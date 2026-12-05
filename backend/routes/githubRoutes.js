const express = require("express");
const crypto = require("node:crypto");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const router = express.Router();

const createToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

router.get("/start", (req, res) => {
  if (!process.env.GITHUB_CLIENT_ID || !process.env.GITHUB_CALLBACK_URL) {
    return res.status(503).send("GitHub OAuth is not configured on the server.");
  }

  const state = crypto.randomBytes(20).toString("hex");
  res.cookie("github_oauth_state", state, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 10 * 60 * 1000,
  });

  const params = new URLSearchParams({
    client_id: process.env.GITHUB_CLIENT_ID,
    redirect_uri: process.env.GITHUB_CALLBACK_URL,
    scope: "read:user user:email",
    state,
  });

  res.redirect(`https://github.com/login/oauth/authorize?${params.toString()}`);
});

router.get("/callback", async (req, res) => {
  try {
    const { code, state } = req.query;
    const savedState = req.cookies?.github_oauth_state;
    res.clearCookie("github_oauth_state");

    if (!code || !state || !savedState || state !== savedState) {
      return res.redirect(`${process.env.CLIENT_URL}/login?oauthError=Invalid%20OAuth%20state`);
    }

    const tokenResponse = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        client_id: process.env.GITHUB_CLIENT_ID,
        client_secret: process.env.GITHUB_CLIENT_SECRET,
        code,
        redirect_uri: process.env.GITHUB_CALLBACK_URL,
      }),
    });

    const tokenData = await tokenResponse.json();
    if (!tokenData.access_token) {
      throw new Error(tokenData.error_description || "GitHub token exchange failed");
    }

    const headers = {
      Authorization: `Bearer ${tokenData.access_token}`,
      Accept: "application/vnd.github+json",
      "User-Agent": "CareerConnect",
    };

    const [profileResponse, emailsResponse] = await Promise.all([
      fetch("https://api.github.com/user", { headers }),
      fetch("https://api.github.com/user/emails", { headers }),
    ]);

    if (!profileResponse.ok || !emailsResponse.ok) {
      throw new Error("Unable to retrieve GitHub account details");
    }

    const profile = await profileResponse.json();
    const emails = await emailsResponse.json();
    const primaryEmail = emails.find((item) => item.primary && item.verified)?.email;

    if (!primaryEmail) {
      throw new Error("Your GitHub account needs a verified primary email address");
    }

    let user = await User.findOne({ email: primaryEmail.toLowerCase() });

    if (!user) {
      const randomPassword = crypto.randomBytes(32).toString("hex");
      const hashedPassword = await bcrypt.hash(randomPassword, 10);
      user = await User.create({
        name: profile.name || profile.login || "GitHub User",
        email: primaryEmail.toLowerCase(),
        password: hashedPassword,
        role: "jobseeker",
        profilePicture: profile.avatar_url || "",
      });
    }

    const appToken = createToken(user._id);
    res.redirect(
      `${process.env.CLIENT_URL}/oauth/callback?token=${encodeURIComponent(appToken)}`
    );
  } catch (error) {
    console.error("GitHub OAuth error:", error.message);
    res.redirect(
      `${process.env.CLIENT_URL}/login?oauthError=${encodeURIComponent(error.message)}`
    );
  }
});

module.exports = router;

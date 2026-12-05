import { useState } from "react";
import {
  Search,
  MapPin,
  BriefcaseBusiness,
  Building2,
  ArrowRight,
  Bookmark,
  Users,
  TrendingUp,
} from "lucide-react";

import { Link } from "react-router-dom";

const jobs = [
  {
    id: 1,
    title: "Frontend Developer",
    company: "TechNova Solutions",
    location: "Delhi, India",
    type: "Full Time",
    salary: "₹4-6 LPA",
    category: "Development",
    logo: "T",
    color: "bg-blue-100 text-blue-700",
  },
  {
    id: 2,
    title: "UI/UX Designer",
    company: "Creative Minds",
    location: "Gurugram, India",
    type: "Full Time",
    salary: "₹3-5 LPA",
    category: "Design",
    logo: "C",
    color: "bg-purple-100 text-purple-700",
  },
  {
    id: 3,
    title: "Backend Developer",
    company: "CodeCraft",
    location: "Noida, India",
    type: "Remote",
    salary: "₹5-8 LPA",
    category: "Development",
    logo: "C",
    color: "bg-green-100 text-green-700",
  },
  {
    id: 4,
    title: "Digital Marketing Executive",
    company: "GrowthX",
    location: "Delhi, India",
    type: "Internship",
    salary: "₹15-20K/month",
    category: "Marketing",
    logo: "G",
    color: "bg-orange-100 text-orange-700",
  },
];

const categories = [
  { name: "Development", icon: "💻", count: "120+ Jobs" },
  { name: "Design", icon: "🎨", count: "85+ Jobs" },
  { name: "Marketing", icon: "📈", count: "60+ Jobs" },
  { name: "Business", icon: "💼", count: "45+ Jobs" },
];

function App() {
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  // Reset all filters
  const resetFilters = () => {
    setSearch("");
    setLocation("");
    setSelectedCategory("All");
  };

  // Select a category and clear previous search
  const handleCategoryChange = (category) => {
    setSearch("");
    setLocation("");
    setSelectedCategory(category);
  };

  // Filter jobs
  const filteredJobs = jobs.filter((job) => {
    const matchesSearch =
      job.title.toLowerCase().includes(search.toLowerCase()) ||
      job.company.toLowerCase().includes(search.toLowerCase());

    const matchesLocation = job.location
      .toLowerCase()
      .includes(location.toLowerCase());

    const matchesCategory =
      selectedCategory === "All" || job.category === selectedCategory;

    return matchesSearch && matchesLocation && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {/* Navbar */}
      <nav className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-indigo-600">
            Career<span className="text-slate-900">Connect</span>
          </h1>

          <div className="hidden md:flex items-center gap-8 text-sm font-medium">
            <a href="#home" className="text-indigo-600">
              Home
            </a>
            <a href="#jobs" className="hover:text-indigo-600">
              Find Jobs
            </a>
            <a href="#categories" className="hover:text-indigo-600">
              Categories
            </a>
            <a href="#recruiters" className="hover:text-indigo-600">
              For Recruiters
            </a>
          </div>

          <div className="flex items-center gap-3">
            <Link to="/login" className="text-gray-700 hover:text-blue-600">
              Login
            </Link>
            <Link
              to="/register"
              className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 transition"
            >
              Sign Up
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section id="home" className="bg-indigo-50">
        <div className="max-w-7xl mx-auto px-6 py-20 text-center">
          <span className="inline-block bg-white text-indigo-600 px-4 py-2 rounded-full text-sm font-semibold mb-6">
            Find your dream career
          </span>

          <h1 className="text-4xl md:text-6xl font-bold leading-tight text-slate-900">
            Find the job that
            <br />
            <span className="text-indigo-600">fits your future.</span>
          </h1>

          <p className="text-slate-500 mt-6 max-w-2xl mx-auto text-lg">
            Discover exciting opportunities, connect with top companies and take
            the next step in your professional journey.
          </p>

          {/* Search Box */}
          <div className="bg-white max-w-4xl mx-auto mt-10 p-3 rounded-2xl shadow-lg flex flex-col md:flex-row gap-3">
            <div className="flex items-center gap-3 flex-1 px-3">
              <Search className="text-indigo-600" size={22} />
              <input
                type="text"
                placeholder="Job title or company"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full outline-none py-3"
              />
            </div>

            <div className="flex items-center gap-3 flex-1 px-3 border-t md:border-t-0 md:border-l border-slate-200">
              <MapPin className="text-indigo-600" size={22} />
              <input
                type="text"
                placeholder="City or location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full outline-none py-3"
              />
            </div>

            <button
              onClick={() =>
                document.getElementById("jobs").scrollIntoView({
                  behavior: "smooth",
                })
              }
              className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-indigo-700"
            >
              Search Jobs
            </button>
          </div>

          <p className="text-sm text-slate-500 mt-5">
            Popular searches: React Developer, UI Designer, Marketing
          </p>
        </div>
      </section>

      {/* Statistics */}
      <section className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-100 flex items-center gap-4">
            <div className="bg-indigo-100 p-4 rounded-xl text-indigo-600">
              <BriefcaseBusiness size={25} />
            </div>
            <div>
              <h2 className="text-2xl font-bold">10,000+</h2>
              <p className="text-slate-500 text-sm">Active Jobs</p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-100 flex items-center gap-4">
            <div className="bg-green-100 p-4 rounded-xl text-green-600">
              <Building2 size={25} />
            </div>
            <div>
              <h2 className="text-2xl font-bold">2,500+</h2>
              <p className="text-slate-500 text-sm">Companies</p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-100 flex items-center gap-4">
            <div className="bg-orange-100 p-4 rounded-xl text-orange-600">
              <Users size={25} />
            </div>
            <div>
              <h2 className="text-2xl font-bold">50,000+</h2>
              <p className="text-slate-500 text-sm">Job Seekers</p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section id="categories" className="max-w-7xl mx-auto px-6 py-12">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-slate-900">
            Explore Categories
          </h2>
          <p className="text-slate-500 mt-2">
            Find opportunities in your preferred field.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
          {categories.map((category) => (
            <button
              key={category.name}
              onClick={() => {
                handleCategoryChange(category.name);
                document.getElementById("jobs").scrollIntoView({
                  behavior: "smooth",
                });
              }}
              className={`bg-white p-6 rounded-2xl border text-left hover:border-indigo-400 hover:shadow-md transition ${
                selectedCategory === category.name
                  ? "border-indigo-500"
                  : "border-slate-100"
              }`}
            >
              <span className="text-3xl">{category.icon}</span>
              <h3 className="font-bold mt-4">{category.name}</h3>
              <p className="text-sm text-slate-500 mt-1">{category.count}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Featured Jobs */}
      <section id="jobs" className="max-w-7xl mx-auto px-6 py-16">
        <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
          <div>
            <h2 className="text-3xl font-bold text-slate-900">Featured Jobs</h2>
            <p className="text-slate-500 mt-2">
              Explore opportunities from top companies.
            </p>
          </div>

          <button
            onClick={resetFilters}
            className="text-indigo-600 font-semibold flex items-center gap-2"
          >
            View all jobs <ArrowRight size={18} />
          </button>
        </div>

        {/* Category Filters */}
        <div className="flex gap-3 flex-wrap mb-6">
          {["All", "Development", "Design", "Marketing", "Business"].map(
            (category) => (
              <button
                key={category}
                onClick={() => handleCategoryChange(category)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                  selectedCategory === category
                    ? "bg-indigo-600 text-white"
                    : "bg-white text-slate-600 border border-slate-200"
                }`}
              >
                {category === "All" ? "All Jobs" : category}
              </button>
            ),
          )}
        </div>

        {/* Job Listings */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredJobs.length > 0 ? (
            filteredJobs.map((job) => (
              <div
                key={job.id}
                className="bg-white p-6 rounded-2xl border border-slate-100 hover:shadow-lg transition"
              >
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-4">
                    <div
                      className={`${job.color} w-14 h-14 rounded-xl flex items-center justify-center text-xl font-bold`}
                    >
                      {job.logo}
                    </div>

                    <div>
                      <h3 className="font-bold text-lg">{job.title}</h3>
                      <p className="text-slate-500 text-sm">{job.company}</p>
                    </div>
                  </div>

                  <button className="text-slate-400 hover:text-indigo-600">
                    <Bookmark size={21} />
                  </button>
                </div>

                <div className="flex flex-wrap gap-3 mt-6 text-sm text-slate-500">
                  <span className="flex items-center gap-1">
                    <MapPin size={16} /> {job.location}
                  </span>
                  <span className="flex items-center gap-1">
                    <BriefcaseBusiness size={16} /> {job.type}
                  </span>
                </div>

                <div className="border-t border-slate-100 mt-6 pt-5 flex justify-between items-center">
                  <div>
                    <p className="text-indigo-600 font-bold">{job.salary}</p>
                    <p className="text-xs text-slate-400">Salary range</p>
                  </div>

                  <button className="bg-indigo-50 text-indigo-600 px-5 py-2 rounded-lg font-semibold hover:bg-indigo-600 hover:text-white transition">
                    Apply Now
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full bg-white rounded-xl p-10 text-center">
              <p className="text-slate-600 font-semibold">No jobs found.</p>

              <p className="text-slate-400 text-sm mt-2">
                Try changing your search or category.
              </p>

              <button
                onClick={resetFilters}
                className="text-indigo-600 font-semibold mt-4"
              >
                Clear filters
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Recruiter Section */}
      <section id="recruiters" className="max-w-7xl mx-auto px-6 pb-16">
        <div className="bg-indigo-600 rounded-3xl p-10 md:p-14 text-white flex flex-col md:flex-row justify-between items-center gap-8">
          <div>
            <h2 className="text-3xl font-bold">
              Looking to hire great talent?
            </h2>
            <p className="text-indigo-100 mt-3">
              Connect with talented professionals and find the right people for
              your team.
            </p>
          </div>

          <button className="bg-white text-indigo-600 px-7 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-indigo-50 whitespace-nowrap">
            Become a Recruiter <ArrowRight size={18} />
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-300 py-8">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <h2 className="text-xl font-bold text-white">CareerConnect</h2>

          <p className="text-sm">© 2026 CareerConnect. All rights reserved.</p>

          <p className="text-sm flex items-center gap-2">
            <TrendingUp size={16} />
            Build your future with us.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;

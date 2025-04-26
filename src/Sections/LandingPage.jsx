import React from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

const Card = ({ children, className }) => (
  <div className={`bg-white p-4 rounded-2xl shadow-md ${className}`}>
    {children}
  </div>
);

const CardContent = ({ children }) => (
  <div className="text-gray-800">{children}</div>
);

const Button = ({ children, className, onClick }) => (
  <motion.button
    whileHover={{ scale: 1.05 }}
    whileTap={{ scale: 0.95 }}
    className={`px-6 py-3 bg-blue-600 text-white font-semibold rounded-2xl hover:bg-blue-700 ${className}`}
    onClick={onClick}
  >
    {children}
  </motion.button>
);

const Navbar = () => {
  const navigate = useNavigate();
  
  return (
    <nav className="bg-white shadow-md p-4 flex justify-between items-center rounded-t-2xl">
      <h1 className="text-blue-500 text-xl font-bold">Skill-Exchange</h1>
      <ul className="flex space-x-4">
        <li>
          <a 
            onClick={() => navigate("/")} 
            className="text-gray-600 hover:text-blue-500 cursor-pointer"
          >
            Home
          </a>
        </li>
        <li>
          <a 
            onClick={() => navigate("/about")} 
            className="text-gray-600 hover:text-blue-500 cursor-pointer"
          >
            About
          </a>
        </li>
        <li>
          <a 
            onClick={() => navigate("/contact")} 
            className="text-gray-600 hover:text-blue-500 cursor-pointer"
          >
            Contact
          </a>
        </li>
      </ul>
    </nav>
  );
};

const Header = () => {
  const navigate = useNavigate(); // ✅ useNavigate() inside the functional component

  return (
    <header className="bg-gradient-to-r from-blue-500 to-purple-600 text-white text-center py-20 rounded-b-2xl">
      <h1 className="text-4xl font-bold mb-4">Welcome to Our Website!!!</h1>
      <p className="text-lg">
        Connect with skilled professionals and learn from the best!
      </p>
      <motion.div
        initial={{ opacity: 0, y: 100 }}
        animate={{ opacity: 20, y: 0 }}
        transition={{ duration: 0.6}}
        className="mt-8"
      >
        <Button
          className="px-8 py-3 bg-white text-blue-600 font-semibold rounded-2xl border-2 border-white shadow-lg hover:bg-blue-50"
          onClick={() => navigate("/temp")}
        >
          Get Started
        </Button>
      </motion.div>
    </header>
  );
};

const FeatureCard = ({ title, description }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5 }}
  >
    <Card className="max-w-sm bg-white rounded-2xl shadow-md p-4">
      <CardContent>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">{title}</h2>
        <p className="text-gray-600">{description}</p>
      </CardContent>
    </Card>
  </motion.div>
);

const LandingPage = () => {
  return (
    <div className="flex justify-center bg-gray-100 min-h-screen overflow-x-hidden">
      <div className="w-full p-6 max-w-6xl mx-auto px-6">
        <Navbar />
        <Header />
        <main className="p-12 grid grid-cols-1 md:grid-cols-3 gap-10">
          <FeatureCard
            title="Skill Exchange"
            description="Learn and teach new skills with people from around the world."
          />
          <FeatureCard
            title="Flexible Learning"
            description="Choose from online or in-person learning sessions."
          />
          <FeatureCard
            title="Verified Professionals"
            description="Connect with industry experts and verified mentors."
          />
        </main>
      </div>
    </div>
  );
};

export default LandingPage;
export { Card, CardContent, Button };

import React from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";


const TempPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-r bg-gradient-to-r from-blue-500 to-purple-500 ">
  
      {/* Hero Section */}
      <div className="flex justify-center py-12 mt-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-6xl bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-2xl shadow-lg text-center py-20 px-6"
        >
          <h2 className="text-4xl font-bold mb-4">
            Welcome to Our Website !!!
          </h2>
          <p className="text-lg mb-8">
            Connect with skilled professionals and learn from the best !
          </p>
          <motion.button
            initial={{ y: 150, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{
              duration: 0.5,
              type: "spring",
              stiffness: 100,
            }}
            onClick={() => navigate("/registration")}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.10 }}
            className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-2xl font-semibold border-2 border-cyan-500 hover:border-red-600 hover:bg-lime-400 hover:text-blue-700 transition-all"
          >
            Get Started
          </motion.button>
        </motion.div>
      </div>

      {/* Info Cards */}
      <div className="flex flex-col md:flex-row justify-center gap-6 mt-12 px-4">
        {[
          {
            title: "Skill Exchange",
            desc: "Learn and teach new skills with people from around the world.",
          },
          {
            title: "Flexible Learning",
            desc: "Choose from online or in-person learning sessions.",
          },
          {
            title: "Verified Professionals",
            desc: "Connect with industry experts and verified mentors.",
          },
        ].map((card) => (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.5 }}
            className="bg-white p-6 rounded-xl shadow-md w-full max-w-sm text-center"
          >
            <h3 className="text-xl font-bold mb-2">{card.title}</h3>
            <p>{card.desc}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default TempPage;

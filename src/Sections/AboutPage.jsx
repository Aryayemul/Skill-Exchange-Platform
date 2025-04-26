import React from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

const AboutPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-md overflow-hidden">
        <div className="p-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="text-3xl font-bold text-center text-blue-600 mb-8">About Skill Exchange</h1>
            
            <div className="prose max-w-none">
              <p className="mb-4">
                Skill Exchange is a platform designed to connect people who want to learn and share skills. 
                Our mission is to create a community where knowledge is freely exchanged and everyone has 
                the opportunity to grow both personally and professionally.
              </p>
              
              <h2 className="text-xl font-semibold mt-8 mb-4 text-gray-800">Our Vision</h2>
              <p className="mb-4">
                We believe that everyone has something valuable to teach and something new to learn. 
                By connecting individuals with complementary skills, we create opportunities for 
                mutual growth and development.
              </p>
              
              <h2 className="text-xl font-semibold mt-8 mb-4 text-gray-800">How It Works</h2>
              <ol className="list-decimal pl-5 mb-4 space-y-2">
                <li>Create a profile and list the skills you can offer and the skills you want to learn</li>
                <li>Browse through listings to find potential skill exchange partners</li>
                <li>Send connection requests to users whose skills match your interests</li>
                <li>Once connected, schedule sessions and start exchanging skills</li>
                <li>Rate your experience and build your reputation in the community</li>
              </ol>
              
              <h2 className="text-xl font-semibold mt-8 mb-4 text-gray-800">Join Our Community</h2>
              <p className="mb-6">
                Whether you're looking to learn a new language, improve your coding skills, or 
                master the art of cooking, Skill Exchange has something for everyone. Join our 
                growing community today and start your learning journey!
              </p>
            </div>
            
            <div className="mt-8 flex justify-center">
              <button 
                onClick={() => navigate("/registration")}
                className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
              >
                Join Now
              </button>
              <button 
                onClick={() => navigate("/")}
                className="ml-4 px-6 py-3 bg-gray-200 text-gray-800 font-medium rounded-lg hover:bg-gray-300 transition-colors"
              >
                Back to Home
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default AboutPage; 
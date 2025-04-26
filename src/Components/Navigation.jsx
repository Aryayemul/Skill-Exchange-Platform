import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useUser } from "../contexts/UserContext";
import Logout from "./Logout";
import { FiUser, FiMessageSquare, FiBell } from "react-icons/fi";
import { requestsAPI } from "../utils/api";

const Navigation = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, userName, currentUser } = useUser();
  const [pendingRequests, setPendingRequests] = useState(0);

  // Debug authentication state and user info
  useEffect(() => {
    console.log("Navigation - Authentication state:", {
      isAuthenticated,
      userName,
      currentUser,
      userId: currentUser?._id,
    });
  }, [isAuthenticated, userName, currentUser]);

  // List of paths where navigation should be hidden
  // const hiddenPaths = ['/', '/temp','/registration'];

  // // Check if current path should hide navigation
  // const shouldHideNavigation = hiddenPaths.includes(location.pathname);

  // if (shouldHideNavigation) {
  //   return null;
  // }

  // Fetch pending requests count
  useEffect(() => {
    const fetchPendingRequests = async () => {
      if (!isAuthenticated) return;

      try {
        const receivedRequests = await requestsAPI.getReceived();
        console.log("Navigation - Received requests:", receivedRequests.length);
        const pendingCount = receivedRequests.filter(
          (req) => req.status === "pending"
        ).length;
        console.log("Navigation - Pending requests count:", pendingCount);
        setPendingRequests(pendingCount);
      } catch (error) {
        console.error("Error fetching pending requests:", error);
      }
    };

    fetchPendingRequests();

    // Set up an interval to check for new requests every minute
    const intervalId = setInterval(fetchPendingRequests, 60000);

    return () => clearInterval(intervalId);
  }, [isAuthenticated]);

  // Handler for clicking Home button
  const handleHomeClick = (e) => {
    e.preventDefault();
    navigate("/homepage");
  };

  // Handler for clicking Profile button
  const handleProfileClick = (e) => {
    e.preventDefault();
    // Navigate directly to the profile page
    navigate("/profile");
  };

  // Handler for notifications - could be expanded to a dropdown in future
  const handleNotificationsClick = (e) => {
    e.preventDefault();
    // Navigate directly to the requests page
    navigate("/requests");
  };

  return (
    <nav className="bg-white shadow-md py-4">
      <div className="container mx-auto px-4 flex justify-between items-center">
        <Link to="/temp" className="text-4xl font-bold text-blue-600">
          Skill-Exchange
        </Link>

        <div className="flex items-center space-x-6">
          {isAuthenticated ? (
            <>
              <a
                href="#"
                onClick={handleHomeClick}
                className={`text-gray-700 hover:text-blue-600 ${
                  location.pathname === "/homepage"
                    ? "text-blue-600 font-semibold"
                    : ""
                }`}
              >
                Home
              </a>
              <Link
                to="/chat"
                className={`text-gray-700 hover:text-blue-600 flex items-center ${
                  location.pathname.startsWith("/chat")
                    ? "text-blue-600 font-semibold"
                    : ""
                }`}
              >
                <FiMessageSquare className="mr-1" />
                Messages
              </Link>
              <a
                href="#"
                onClick={handleNotificationsClick}
                className="text-gray-700 hover:text-blue-600 relative"
              >
                <FiBell className="text-xl" />
                {pendingRequests > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-4 h-4 flex items-center justify-center rounded-full">
                    {pendingRequests > 9 ? "9+" : pendingRequests}
                  </span>
                )}
              </a>
              <a
                href="#"
                onClick={handleProfileClick}
                className={`text-gray-700 hover:text-blue-600 ${
                  location.pathname === "/profile"
                    ? "text-blue-600 font-semibold"
                    : ""
                }`}
              >
                <div className="flex items-center">
                  <FiUser className="mr-1" />
                  Profile
                </div>
              </a>
              <div className="flex items-center">
                <span className="mr-4 text-gray-700">
                  Hello, {currentUser?.name || userName || "User"}
                </span>
                <Logout />
              </div>
            </>
          ) : (
            <>
              <Link
                to="/temp"
                className={`text-gray-700 hover:text-blue-600`}
              >
                Home  
              </Link>
              <Link to="/about" className={`text-gray-700 hover:text-blue-600`}>
                About
              </Link>
              <Link
                to="/contact"
                className={`text-gray-700 hover:text-blue-600`}
              >
                Contact
              </Link>
              <Link
                to="/login"
                className={`bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 hover:text-white `}
              >
                Login
              </Link>
              <Link
                to="/registration"
                className={`bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 hover:text-white`}
              >
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navigation;

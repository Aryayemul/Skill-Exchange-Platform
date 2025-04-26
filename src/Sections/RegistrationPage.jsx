import React, { useState } from "react";
import { motion } from "framer-motion";
import "./Registration.css";
import { useNavigate } from "react-router-dom";
import { setAuthData } from "../utils/auth";
import { authAPI } from "../utils/api";
import { useUser } from "../contexts/UserContext";

const RegistrationPage = () => {
  const navigate = useNavigate();
  const { setCurrentUser } = useUser();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    fullName: "",
    username: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    profilePicture: null,
    skillsOffered: "",
    skillCategory: "",
    skillProficiency: "",
    skillsWanted: "",
    learningMode: "",
    experienceLevel: "",
    country: "",
    city: "",
    availability: "",
    bio: "",
    portfolioURL: "",
    preferredLanguages: "",
    referralCode: "",
    termsAccepted: false,
  });

  const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : type === "file" ? files[0] : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (!formData.termsAccepted) {
      setError("You must accept the terms and conditions");
      return;
    }
    
    try {
      setLoading(true);
      setError(null);
      
      // Prepare data for API
      const userData = {
        name: formData.fullName,
        email: formData.email,
        password: formData.password,
        skills: formData.skillsOffered.split(',').map(skill => skill.trim()),
        seeking: formData.skillsWanted.split(',').map(skill => skill.trim()),
        location: `${formData.city}, ${formData.country}`,
        bio: formData.bio,
        availability: formData.availability || 'Flexible'
      };
      
      console.log('Attempting to register with data:', { ...userData, password: '[REDACTED]' });
      
      // Register user using API service
      try {
        const data = await authAPI.register(userData);
        
        // Store auth data
        setAuthData(data.token, data._id, data.name);
        
        // Update user context
        setCurrentUser(data);
        
        console.log("User Registered:", data);
        
        // Navigate to homepage on success
        navigate('/homepage');
      } catch (apiError) {
        console.error('API registration error:', apiError);
        setError(apiError.message);
      }
    } catch (err) {
      console.error('Registration submission error:', err);
      setError(err.message || 'An unexpected error occurred during registration');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1 }}
      className="registration-container"
    >
      <div className="form-wrapper">
        <h2 className="form-title">Join the Skill Exchange Platform</h2>
        
        {error && (
          <div className="error-message">
            <p>{error}</p>
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="form-grid">
          {step === 1 && (
            <>
              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <label>Username</label>
                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  required
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <label>Email Address</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <label>Phone Number</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <label>Password</label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <label>Confirm Password</label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <label>Profile Picture</label>
                <input
                  type="file"
                  name="profilePicture"
                  onChange={handleChange}
                  className="file-input"
                />
              </div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setStep(2)}
              >
                Next
              </button>
            </>
          )}

          {step === 2 && (
            <>
              <div className="form-group">
                <label>Skills Offered</label>
                <input
                  type="text"
                  name="skillsOffered"
                  value={formData.skillsOffered}
                  onChange={handleChange}
                  required
                  className="form-input"
                  placeholder="Separate skills with commas"
                />
              </div>
              <div className="form-group">
                <label>Skill Category</label>
                <input
                  type="text"
                  name="skillCategory"
                  value={formData.skillCategory}
                  onChange={handleChange}
                  required
                  className="form-input"
                />
              </div>
              <div  className="form-group">
                <label>Skill Proficiency</label>
                <select style={{background: "white"}}
                  name="skillProficiency"
                  onChange={handleChange}
                  required
                  className="form-input"
                >
                  <option value="">Select level</option>
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Expert">Expert</option>
                </select>
              </div>
              <div className="form-group">
                <label>Skills Wanted</label>
                <input
                  type="text"
                  name="skillsWanted"
                  value={formData.skillsWanted}
                  onChange={handleChange}
                  required
                  className="form-input"
                  placeholder="Separate skills with commas"
                />
              </div>
              <div className="form-group">
                <label>Learning Mode</label>
                <select style={{background: "white"}}
                  name="learningMode"
                  onChange={handleChange}
                  required
                  className="form-input"
                >
                  <option value="">Select Mode</option>
                  <option value="Chat">Chat</option>
                  <option value="VideoCall">Video Call</option>
                  <option value="VideoLectures">Video Lectures</option>
                </select>
              </div>
              <div className="form-group">
                <label>Country</label>
                <input
                  type="text"
                  name="country"
                  value={formData.country}
                  onChange={handleChange}
                  required
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <label>City</label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  required
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <label>Availability</label>
                <select style={{background: "white"}}
                  name="availability"
                  value={formData.availability}
                  onChange={handleChange}
                  required
                  className="form-input"
                >
                  <option value="">Select Availability</option>
                  <option value="Weekdays">Weekdays</option>
                  <option value="Weekends">Weekends</option>
                  <option value="Evenings">Evenings</option>
                  <option value="Mornings">Mornings</option>
                  <option value="Flexible">Flexible</option>
                </select>
              </div>
              <div className="form-group">
                <label>Short Bio</label>
                <textarea
                  name="bio"
                  value={formData.bio}
                  onChange={handleChange}
                  className="form-input textarea"
                ></textarea>
              </div>
              <div className="checkbox-group">
                <input
                  type="checkbox"
                  name="termsAccepted"
                  checked={formData.termsAccepted}
                  onChange={handleChange}
                  required
                />
                <label style={{color: "white"}} >I agree to the Terms & Conditions</label>
              </div>
              <div className="button-group">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setStep(1)}
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={loading}
                >
                  {loading ? 'Registering...' : 'Register'}
                </button>
              </div>
            </>
          )}
        </form>
      </div>
    </motion.div>
  );
};

export default RegistrationPage;
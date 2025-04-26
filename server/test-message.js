import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Message from './models/messageModel.js';
import connectDB from './config/db.js';

// Load environment variables
dotenv.config();

// Connect to MongoDB
connectDB();

async function testMessageCreation() {
  try {
    console.log('Testing message creation...');
    
    // Create some test ObjectIds
    const senderId = new mongoose.Types.ObjectId();
    const recipientId = new mongoose.Types.ObjectId();
    
    console.log('Using test sender ID:', senderId);
    console.log('Using test recipient ID:', recipientId);
    
    // Create a message with the correct fields
    const messageData = {
      sender: senderId,
      recipient: recipientId,
      content: 'Test message content'
    };
    
    console.log('Creating message with data:', messageData);
    
    const message = await Message.create(messageData);
    
    console.log('Message created successfully:', message);
    
    // Close the connection
    await mongoose.connection.close();
    console.log('Database connection closed');
  } catch (error) {
    console.error('Error creating message:', error);
    console.error('Stack trace:', error.stack);
    
    // Close the connection
    await mongoose.connection.close();
    console.log('Database connection closed');
  }
}

// Run the test
testMessageCreation(); 
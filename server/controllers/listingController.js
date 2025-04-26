import Listing from '../models/listingModel.js';
import User from '../models/userModel.js';

// @desc    Create a new listing
// @route   POST /api/listings
// @access  Private
export const createListing = async (req, res) => {
  try {
    const { offer, seek, proficiency, description } = req.body;

    const listing = await Listing.create({
      userId: req.user._id,
      offer,
      seek,
      proficiency,
      description,
      status: 'available'
    });

    res.status(201).json(listing);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all listings
// @route   GET /api/listings
// @access  Public
export const getListings = async (req, res) => {
  try {
    const listings = await Listing.find({}).populate('userId', 'name rating availability');
    res.json(listings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get listing by ID
// @route   GET /api/listings/:id
// @access  Public
export const getListingById = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id).populate(
      'userId',
      'name skills seeking rating availability bio location'
    );

    if (listing) {
      res.json(listing);
    } else {
      res.status(404).json({ message: 'Listing not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get current user's listings
// @route   GET /api/listings/mylistings
// @access  Private
export const getMyListings = async (req, res) => {
  try {
    const listings = await Listing.find({ userId: req.user._id });
    res.json(listings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update a listing
// @route   PUT /api/listings/:id
// @access  Private
export const updateListing = async (req, res) => {
  try {
    const { offer, seek, proficiency, description, status } = req.body;

    const listing = await Listing.findById(req.params.id);

    if (!listing) {
      return res.status(404).json({ message: 'Listing not found' });
    }

    // Check if user owns the listing
    if (listing.userId.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    listing.offer = offer || listing.offer;
    listing.seek = seek || listing.seek;
    listing.proficiency = proficiency || listing.proficiency;
    listing.description = description || listing.description;
    listing.status = status || listing.status;

    const updatedListing = await listing.save();
    res.json(updatedListing);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a listing
// @route   DELETE /api/listings/:id
// @access  Private
export const deleteListing = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);

    if (!listing) {
      return res.status(404).json({ message: 'Listing not found' });
    }

    // Check if user owns the listing
    if (listing.userId.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    await listing.deleteOne();
    res.json({ message: 'Listing removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get listings by search/filter
// @route   GET /api/listings/search
// @access  Public
export const getListingsBySearch = async (req, res) => {
  try {
    const { searchTerm, skill } = req.query;
    let query = {};

    // If search term exists, search in offer, seek, and description
    if (searchTerm) {
      query = {
        $or: [
          { offer: { $regex: searchTerm, $options: 'i' } },
          { seek: { $regex: searchTerm, $options: 'i' } },
          { description: { $regex: searchTerm, $options: 'i' } }
        ]
      };
    }

    // If skill filter exists, filter by offer or seek matching the skill
    if (skill && skill !== 'All') {
      query = {
        ...query,
        $or: [
          { offer: skill },
          { seek: skill }
        ]
      };
    }

    const listings = await Listing.find(query).populate('userId', 'name rating availability');
    res.json(listings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}; 
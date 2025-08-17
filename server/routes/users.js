const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { authenticateToken, requireOwnership } = require('../middleware/auth');
const { uploadToCloudinary } = require('../services/cloudinaryService');

// Get user profile
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('skills.skill', 'name category description')
      .populate('connections.user', 'firstName lastName avatar headline')
      .populate('followers', 'firstName lastName avatar')
      .populate('following', 'firstName lastName avatar');

    res.json({
      success: true,
      data: { user }
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch profile',
      error: error.message
    });
  }
});

// Update user profile
router.put('/profile', authenticateToken, async (req, res) => {
  try {
    const allowedUpdates = [
      'firstName', 'lastName', 'headline', 'bio', 'location', 
      'phone', 'languages', 'socialLinks', 'jobPreferences'
    ];

    const updates = {};
    allowedUpdates.forEach(field => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updates,
      { new: true, runValidators: true }
    ).populate('skills.skill', 'name category description');

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: { user }
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile',
      error: error.message
    });
  }
});

// Upload avatar
router.post('/avatar', authenticateToken, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    const result = await uploadToCloudinary(req.file, 'avatars');
    
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { avatar: result.secure_url },
      { new: true }
    );

    res.json({
      success: true,
      message: 'Avatar uploaded successfully',
      data: { avatar: result.secure_url }
    });
  } catch (error) {
    console.error('Upload avatar error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to upload avatar',
      error: error.message
    });
  }
});

// Add skills
router.post('/skills', authenticateToken, async (req, res) => {
  try {
    const { skillId, level } = req.body;

    const user = await User.findById(req.user._id);
    
    // Check if skill already exists
    const existingSkill = user.skills.find(
      s => s.skill.toString() === skillId
    );

    if (existingSkill) {
      return res.status(400).json({
        success: false,
        message: 'Skill already exists'
      });
    }

    user.skills.push({
      skill: skillId,
      level: level || 'Intermediate'
    });

    await user.save();
    await user.populate('skills.skill', 'name category description');

    res.json({
      success: true,
      message: 'Skill added successfully',
      data: { skills: user.skills }
    });
  } catch (error) {
    console.error('Add skill error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add skill',
      error: error.message
    });
  }
});

// Update skill level
router.put('/skills/:skillId', authenticateToken, async (req, res) => {
  try {
    const { level } = req.body;
    const { skillId } = req.params;

    const user = await User.findById(req.user._id);
    const skill = user.skills.find(
      s => s.skill.toString() === skillId
    );

    if (!skill) {
      return res.status(404).json({
        success: false,
        message: 'Skill not found'
      });
    }

    skill.level = level;
    await user.save();
    await user.populate('skills.skill', 'name category description');

    res.json({
      success: true,
      message: 'Skill updated successfully',
      data: { skills: user.skills }
    });
  } catch (error) {
    console.error('Update skill error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update skill',
      error: error.message
    });
  }
});

// Remove skill
router.delete('/skills/:skillId', authenticateToken, async (req, res) => {
  try {
    const { skillId } = req.params;

    const user = await User.findById(req.user._id);
    user.skills = user.skills.filter(
      s => s.skill.toString() !== skillId
    );

    await user.save();
    await user.populate('skills.skill', 'name category description');

    res.json({
      success: true,
      message: 'Skill removed successfully',
      data: { skills: user.skills }
    });
  } catch (error) {
    console.error('Remove skill error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to remove skill',
      error: error.message
    });
  }
});

// Add experience
router.post('/experience', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    user.experience.push(req.body);
    await user.save();

    res.json({
      success: true,
      message: 'Experience added successfully',
      data: { experience: user.experience }
    });
  } catch (error) {
    console.error('Add experience error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add experience',
      error: error.message
    });
  }
});

// Update experience
router.put('/experience/:expId', authenticateToken, async (req, res) => {
  try {
    const { expId } = req.params;
    const user = await User.findById(req.user._id);
    
    const expIndex = user.experience.findIndex(
      exp => exp._id.toString() === expId
    );

    if (expIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Experience not found'
      });
    }

    user.experience[expIndex] = { ...user.experience[expIndex], ...req.body };
    await user.save();

    res.json({
      success: true,
      message: 'Experience updated successfully',
      data: { experience: user.experience }
    });
  } catch (error) {
    console.error('Update experience error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update experience',
      error: error.message
    });
  }
});

// Remove experience
router.delete('/experience/:expId', authenticateToken, async (req, res) => {
  try {
    const { expId } = req.params;
    const user = await User.findById(req.user._id);
    
    user.experience = user.experience.filter(
      exp => exp._id.toString() !== expId
    );

    await user.save();

    res.json({
      success: true,
      message: 'Experience removed successfully',
      data: { experience: user.experience }
    });
  } catch (error) {
    console.error('Remove experience error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to remove experience',
      error: error.message
    });
  }
});

// Add education
router.post('/education', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    user.education.push(req.body);
    await user.save();

    res.json({
      success: true,
      message: 'Education added successfully',
      data: { education: user.education }
    });
  } catch (error) {
    console.error('Add education error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add education',
      error: error.message
    });
  }
});

// Update education
router.put('/education/:eduId', authenticateToken, async (req, res) => {
  try {
    const { eduId } = req.params;
    const user = await User.findById(req.user._id);
    
    const eduIndex = user.education.findIndex(
      edu => edu._id.toString() === eduId
    );

    if (eduIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Education not found'
      });
    }

    user.education[eduIndex] = { ...user.education[eduIndex], ...req.body };
    await user.save();

    res.json({
      success: true,
      message: 'Education updated successfully',
      data: { education: user.education }
    });
  } catch (error) {
    console.error('Update education error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update education',
      error: error.message
    });
  }
});

// Remove education
router.delete('/education/:eduId', authenticateToken, async (req, res) => {
  try {
    const { eduId } = req.params;
    const user = await User.findById(req.user._id);
    
    user.education = user.education.filter(
      edu => edu._id.toString() !== eduId
    );

    await user.save();

    res.json({
      success: true,
      message: 'Education removed successfully',
      data: { education: user.education }
    });
  } catch (error) {
    console.error('Remove education error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to remove education',
      error: error.message
    });
  }
});

// Send connection request
router.post('/connect/:userId', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params;

    if (userId === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Cannot connect with yourself'
      });
    }

    const targetUser = await User.findById(userId);
    if (!targetUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if connection already exists
    const existingConnection = req.user.connections.find(
      conn => conn.user.toString() === userId
    );

    if (existingConnection) {
      return res.status(400).json({
        success: false,
        message: 'Connection request already sent'
      });
    }

    // Add connection request
    req.user.connections.push({
      user: userId,
      status: 'pending'
    });

    await req.user.save();

    res.json({
      success: true,
      message: 'Connection request sent successfully'
    });
  } catch (error) {
    console.error('Send connection error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send connection request',
      error: error.message
    });
  }
});

// Accept/Reject connection request
router.put('/connections/:userId', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params;
    const { status } = req.body; // 'accepted' or 'rejected'

    const user = await User.findById(req.user._id);
    const connection = user.connections.find(
      conn => conn.user.toString() === userId
    );

    if (!connection) {
      return res.status(404).json({
        success: false,
        message: 'Connection request not found'
      });
    }

    if (connection.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Connection request already processed'
      });
    }

    connection.status = status;
    connection.connectedAt = status === 'accepted' ? new Date() : null;

    if (status === 'accepted') {
      // Add to followers/following
      if (!user.followers.includes(userId)) {
        user.followers.push(userId);
      }
      if (!user.following.includes(userId)) {
        user.following.push(userId);
      }
    }

    await user.save();

    res.json({
      success: true,
      message: `Connection ${status} successfully`
    });
  } catch (error) {
    console.error('Update connection error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update connection',
      error: error.message
    });
  }
});

// Get user connections
router.get('/connections', authenticateToken, async (req, res) => {
  try {
    const { status } = req.query;
    
    const user = await User.findById(req.user._id)
      .populate({
        path: 'connections.user',
        select: 'firstName lastName avatar headline company location'
      });

    let connections = user.connections;
    if (status) {
      connections = connections.filter(conn => conn.status === status);
    }

    res.json({
      success: true,
      data: { connections }
    });
  } catch (error) {
    console.error('Get connections error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch connections',
      error: error.message
    });
  }
});

// Search users
router.get('/search', authenticateToken, async (req, res) => {
  try {
    const {
      q,
      skills,
      location,
      page = 1,
      limit = 10
    } = req.query;

    const filter = { _id: { $ne: req.user._id } };

    if (q) {
      filter.$text = { $search: q };
    }

    if (skills) {
      const skillArray = skills.split(',');
      filter['skills.skill'] = { $in: skillArray };
    }

    if (location) {
      filter['location.city'] = { $regex: location, $options: 'i' };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const users = await User.find(filter)
      .select('firstName lastName avatar headline company location skills')
      .populate('skills.skill', 'name category')
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    const total = await User.countDocuments(filter);

    res.json({
      success: true,
      data: {
        users,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    console.error('Search users error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search users',
      error: error.message
    });
  }
});

// Get user by ID (public profile)
router.get('/:userId', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId)
      .select('-password -emailVerificationToken -passwordResetToken')
      .populate('skills.skill', 'name category description')
      .populate('connections.user', 'firstName lastName avatar headline')
      .populate('followers', 'firstName lastName avatar')
      .populate('following', 'firstName lastName avatar');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      data: { user }
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user',
      error: error.message
    });
  }
});

// Update user settings
router.put('/settings', authenticateToken, async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { settings: req.body },
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: 'Settings updated successfully',
      data: { settings: user.settings }
    });
  } catch (error) {
    console.error('Update settings error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update settings',
      error: error.message
    });
  }
});

module.exports = router;

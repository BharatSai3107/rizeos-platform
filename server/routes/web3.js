const express = require('express');
const router = express.Router();
const { ethers } = require('ethers');
const User = require('../models/User');
const { authenticateToken } = require('../middleware/auth');

// Connect wallet
router.post('/connect-wallet', authenticateToken, async (req, res) => {
  try {
    const { walletAddress, walletType = 'MetaMask' } = req.body;

    if (!ethers.isAddress(walletAddress)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid wallet address'
      });
    }

    // Check if wallet is already connected to another account
    const existingUser = await User.findOne({
      'web3.walletAddress': walletAddress.toLowerCase(),
      _id: { $ne: req.user._id }
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Wallet is already connected to another account'
      });
    }

    // Update user's wallet information
    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        'web3.walletAddress': walletAddress.toLowerCase(),
        'web3.walletType': walletType
      },
      { new: true }
    );

    res.json({
      success: true,
      message: 'Wallet connected successfully',
      data: { walletAddress: user.web3.walletAddress }
    });
  } catch (error) {
    console.error('Connect wallet error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to connect wallet',
      error: error.message
    });
  }
});

// Get wallet NFTs
router.get('/nfts', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    if (!user.web3.walletAddress) {
      return res.status(400).json({
        success: false,
        message: 'Wallet not connected'
      });
    }

    // In a real implementation, you would fetch NFTs from blockchain
    // For demo purposes, we'll return mock data
    const mockNFTs = [
      {
        tokenId: '1',
        contractAddress: '0x1234567890123456789012345678901234567890',
        name: 'Skill Verification: React.js',
        description: 'Verified React.js development skills',
        image: 'https://via.placeholder.com/300x300/3b82f6/ffffff?text=React',
        type: 'skill-verification'
      },
      {
        tokenId: '2',
        contractAddress: '0x1234567890123456789012345678901234567890',
        name: 'Achievement: Top Performer',
        description: 'Recognized as top performer in Q1 2024',
        image: 'https://via.placeholder.com/300x300/10b981/ffffff?text=Achievement',
        type: 'achievement'
      }
    ];

    res.json({
      success: true,
      data: { nfts: mockNFTs }
    });
  } catch (error) {
    console.error('Get NFTs error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch NFTs',
      error: error.message
    });
  }
});

// Verify skill on blockchain
router.post('/verify-skill', authenticateToken, async (req, res) => {
  try {
    const { skillId, skillName, verificationMethod } = req.body;

    const user = await User.findById(req.user._id);
    
    if (!user.web3.walletAddress) {
      return res.status(400).json({
        success: false,
        message: 'Wallet not connected'
      });
    }

    // In a real implementation, this would interact with smart contracts
    // For demo purposes, we'll simulate the verification process
    
    // Generate a mock NFT for skill verification
    const skillNFT = {
      tokenId: Date.now().toString(),
      contractAddress: '0x1234567890123456789012345678901234567890',
      name: `Skill Verification: ${skillName}`,
      description: `Verified ${skillName} skills through ${verificationMethod}`,
      image: `https://via.placeholder.com/300x300/3b82f6/ffffff?text=${skillName}`,
      verifiedAt: new Date(),
      verificationMethod
    };

    // Add to user's achievements
    user.web3.achievements.push({
      title: `Skill Verification: ${skillName}`,
      description: `Verified ${skillName} skills through ${verificationMethod}`,
      tokenId: skillNFT.tokenId,
      contractAddress: skillNFT.contractAddress,
      earnedAt: new Date()
    });

    // Update skill verification status
    const skill = user.skills.find(s => s.skill.toString() === skillId);
    if (skill) {
      skill.verified = true;
      skill.verifiedAt = new Date();
    }

    await user.save();

    res.json({
      success: true,
      message: 'Skill verified successfully',
      data: { 
        nft: skillNFT,
        achievement: user.web3.achievements[user.web3.achievements.length - 1]
      }
    });
  } catch (error) {
    console.error('Verify skill error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to verify skill',
      error: error.message
    });
  }
});

// Get user achievements
router.get('/achievements', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    res.json({
      success: true,
      data: { 
        achievements: user.web3.achievements,
        reputation: user.web3.reputation
      }
    });
  } catch (error) {
    console.error('Get achievements error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch achievements',
      error: error.message
    });
  }
});

// Mint achievement NFT
router.post('/mint-achievement', authenticateToken, async (req, res) => {
  try {
    const { title, description, achievementType } = req.body;

    const user = await User.findById(req.user._id);
    
    if (!user.web3.walletAddress) {
      return res.status(400).json({
        success: false,
        message: 'Wallet not connected'
      });
    }

    // In a real implementation, this would mint an NFT on the blockchain
    // For demo purposes, we'll simulate the minting process
    
    const achievementNFT = {
      tokenId: Date.now().toString(),
      contractAddress: '0x1234567890123456789012345678901234567890',
      name: title,
      description: description,
      image: `https://via.placeholder.com/300x300/8b5cf6/ffffff?text=${achievementType}`,
      type: achievementType,
      mintedAt: new Date()
    };

    // Add to user's achievements
    user.web3.achievements.push({
      title,
      description,
      tokenId: achievementNFT.tokenId,
      contractAddress: achievementNFT.contractAddress,
      earnedAt: new Date()
    });

    // Increase reputation
    user.web3.reputation += 10;

    await user.save();

    res.json({
      success: true,
      message: 'Achievement NFT minted successfully',
      data: { 
        nft: achievementNFT,
        newReputation: user.web3.reputation
      }
    });
  } catch (error) {
    console.error('Mint achievement error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to mint achievement NFT',
      error: error.message
    });
  }
});

// Get wallet balance
router.get('/balance', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    if (!user.web3.walletAddress) {
      return res.status(400).json({
        success: false,
        message: 'Wallet not connected'
      });
    }

    // In a real implementation, you would fetch balance from blockchain
    // For demo purposes, we'll return mock data
    const mockBalance = {
      eth: '0.5',
      usdc: '1000',
      rizeos: '500'
    };

    res.json({
      success: true,
      data: { balance: mockBalance }
    });
  } catch (error) {
    console.error('Get balance error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch wallet balance',
      error: error.message
    });
  }
});

// Get transaction history
router.get('/transactions', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    if (!user.web3.walletAddress) {
      return res.status(400).json({
        success: false,
        message: 'Wallet not connected'
      });
    }

    // In a real implementation, you would fetch transactions from blockchain
    // For demo purposes, we'll return mock data
    const mockTransactions = [
      {
        hash: '0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef',
        type: 'mint',
        description: 'Minted Skill Verification NFT',
        amount: '0.001 ETH',
        timestamp: new Date(Date.now() - 86400000), // 1 day ago
        status: 'confirmed'
      },
      {
        hash: '0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890',
        type: 'transfer',
        description: 'Received RizeOS tokens',
        amount: '100 RIZEOS',
        timestamp: new Date(Date.now() - 172800000), // 2 days ago
        status: 'confirmed'
      }
    ];

    res.json({
      success: true,
      data: { transactions: mockTransactions }
    });
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch transaction history',
      error: error.message
    });
  }
});

// Disconnect wallet
router.delete('/disconnect-wallet', authenticateToken, async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        'web3.walletAddress': null,
        'web3.walletType': null
      },
      { new: true }
    );

    res.json({
      success: true,
      message: 'Wallet disconnected successfully'
    });
  } catch (error) {
    console.error('Disconnect wallet error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to disconnect wallet',
      error: error.message
    });
  }
});

// Get Web3 profile summary
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    const web3Profile = {
      walletConnected: !!user.web3.walletAddress,
      walletAddress: user.web3.walletAddress,
      walletType: user.web3.walletType,
      reputation: user.web3.reputation,
      achievementsCount: user.web3.achievements.length,
      nftsCount: user.web3.nfts.length,
      totalEarnings: '0.5 ETH', // Mock data
      verifiedSkills: user.skills.filter(s => s.verified).length
    };

    res.json({
      success: true,
      data: { web3Profile }
    });
  } catch (error) {
    console.error('Get Web3 profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch Web3 profile',
      error: error.message
    });
  }
});

module.exports = router;

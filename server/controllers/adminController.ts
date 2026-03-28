import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import File from '../models/File.js';
import Job from '../models/Job.js';
import { Request, Response } from 'express';

export const initAdmin = async () => {
  try {
    const adminEmail = 'admin@pandafun.com';
    const existingAdmin = await User.findOne({ email: adminEmail });
    if (!existingAdmin) {
      const hashedPassword = await bcrypt.hash('123456', 10);
      const admin = new User({
        email: adminEmail,
        password: hashedPassword,
        role: 'admin'
      });
      await admin.save();
      console.log('Default admin created: admin@pandafun.com / 123456');
    }
  } catch (error) {
    console.error('Error initializing admin:', error);
  }
};

export const getStats = async (req: Request, res: Response) => {
  try {
    const userCount = await User.countDocuments();
    const fileCount = await File.countDocuments();
    const jobCount = await Job.countDocuments();
    
    const recentFiles = await File.find().sort({ createdAt: -1 }).limit(10);
    const recentJobs = await Job.find().sort({ createdAt: -1 }).limit(10).populate('fileId');
    
    res.json({
      stats: { users: userCount, files: fileCount, jobs: jobCount },
      recentFiles,
      recentJobs
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching stats' });
  }
};

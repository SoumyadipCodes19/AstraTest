import { Request, Response, NextFunction } from 'express';
import User from '../models/User';
import { ApiResponse } from '../types';

export async function syncUser(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userEmail = req.user?.email;
    const userName = req.user?.name;
    const userImage = req.user?.image;

    if (!userEmail) {
      res.status(401).json({ success: false, error: 'Unauthorized: No email in token' });
      return;
    }

    // Upsert the user
    const user = await User.findOneAndUpdate(
      { email: userEmail },
      { 
        $set: { 
          name: userName, 
          image: userImage,
          lastLogin: new Date()
        },
        $inc: { loginCount: 1 }
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    const response: ApiResponse = {
      success: true,
      data: user,
      message: 'User synced successfully',
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
}

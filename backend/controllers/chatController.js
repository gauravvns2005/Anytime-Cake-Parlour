import ChatMessage from '../models/ChatMessage.js';

export const getChatHistory = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const messages = await ChatMessage.find({ userId }).sort({ createdAt: 1 });
    res.status(200).json({ success: true, messages });
  } catch (error) {
    next(error);
  }
};

export const getActiveChatUsers = async (req, res, next) => {
  try {
    const users = await ChatMessage.aggregate([
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id: "$userId",
          userName: { $first: "$userName" },
          lastMessage: { $first: "$message" },
          lastMessageTime: { $first: "$createdAt" },
          unreadCount: {
            $sum: {
              $cond: [{ $and: [{ $eq: ["$sender", "customer"] }, { $eq: ["$isRead", false] }] }, 1, 0]
            }
          }
        }
      },
      { $sort: { lastMessageTime: -1 } }
    ]);
    res.status(200).json({ success: true, users });
  } catch (error) {
    next(error);
  }
};

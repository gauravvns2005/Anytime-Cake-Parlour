import CustomCakeRequest from '../models/CustomCakeRequest.js';


export const createCustomRequest = async (req, res, next) => {
  try {
    const {
      customerName,
      customerEmail,
      customerPhone,
      cakeTitle,
      preferredFlavor,
      preferredWeight,
      eventDate,
      description,
      referenceImage
    } = req.body;

    if (!cakeTitle || !description || !eventDate) {
      return res.status(400).json({ success: false, message: 'Please provide cake title, event date, and description.' });
    }

    const newRequest = await CustomCakeRequest.create({
      user: req.user ? req.user._id : undefined,
      customerName: customerName || (req.user ? req.user.name : 'Valued Customer'),
      customerEmail: customerEmail || (req.user ? req.user.email : ''),
      customerPhone: customerPhone || (req.user ? req.user.phone : ''),
      cakeTitle,
      preferredFlavor: preferredFlavor || 'Chocolate Truffle',
      preferredWeight: preferredWeight || '1 KG',
      eventDate,
      description,
      referenceImage: referenceImage || ''
    });

    res.status(201).json({
      success: true,
      message: 'Custom cake request submitted successfully!',
      request: newRequest
    });
  } catch (error) {
    next(error);
  }
};


export const getMyCustomRequests = async (req, res, next) => {
  try {
    const userEmail = req.user ? req.user.email : req.query.email;
    if (!userEmail) {
      return res.status(200).json({ success: true, requests: [] });
    }

    const requests = await CustomCakeRequest.find({
      $or: [
        { user: req.user ? req.user._id : null },
        { customerEmail: userEmail }
      ]
    }).sort({ createdAt: -1 });

    res.status(200).json({ success: true, requests });
  } catch (error) {
    next(error);
  }
};


export const getAllCustomRequestsAdmin = async (req, res, next) => {
  try {
    const requests = await CustomCakeRequest.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, requests });
  } catch (error) {
    next(error);
  }
};


export const updateCustomRequestStatusAdmin = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, adminPrice, adminNotes } = req.body;

    const requestItem = await CustomCakeRequest.findById(id);
    if (!requestItem) {
      return res.status(404).json({ success: false, message: 'Custom request not found' });
    }

    if (status) requestItem.status = status;
    if (adminPrice !== undefined) requestItem.adminPrice = Number(adminPrice);
    if (adminNotes !== undefined) requestItem.adminNotes = adminNotes;

    await requestItem.save();

    res.status(200).json({
      success: true,
      message: `Request status updated to '${requestItem.status}'`,
      request: requestItem
    });
  } catch (error) {
    next(error);
  }
};

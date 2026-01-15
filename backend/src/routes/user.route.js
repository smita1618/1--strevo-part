// import express from "express";
// import { protectRoute } from "../middleware/auth.middleware.js";
// import {
//   acceptFriendRequest,
//   getFriendRequests,
//   getMyFriends,
//   getOutgoingFriendReqs,
//   getRecommendedUsers,
//   sendFriendRequest,
// } from "../controllers/user.controller.js";



// // create router
// const router = express.Router();

// // apply auth middleware to all routes
// router.use(protectRoute);

// router.get("/", getRecommendedUsers);
// router.get("/friends", getMyFriends);

// router.post("/friend-request/:id", sendFriendRequest);
// router.put("/friend-request/:id/accept", acceptFriendRequest);

// router.get("/friend-requests", getFriendRequests);
// router.get("/outgoing-friend-requests", getOutgoingFriendReqs);



// export default router;



import express from "express";
import { protectRoute } from "../middleware/auth.middleware.js";
import User from "../models/User.js";
import FriendRequest from "../models/FriendRequest.js";  // only once!
import {
  acceptFriendRequest,
  getFriendRequests,
  getMyFriends,
  getOutgoingFriendReqs,
  getRecommendedUsers,
  sendFriendRequest,
} from "../controllers/user.controller.js";


// create router
const router = express.Router();

// apply auth middleware to all routes
router.use(protectRoute);

router.get("/", getRecommendedUsers);
router.get("/friends", getMyFriends);

router.post("/friend-request/:id", sendFriendRequest);
router.put("/friend-request/:id/accept", acceptFriendRequest);

router.get("/friend-requests", getFriendRequests);
router.get("/outgoing-friend-requests", getOutgoingFriendReqs);


router.delete("/friend/:friendId", async (req, res) => {
  try {
    const { friendId } = req.params;
    const userId = req.user._id;

    // 1️⃣ Remove from BOTH friends lists
    await User.findByIdAndUpdate(userId, { $pull: { friends: friendId } });
    await User.findByIdAndUpdate(friendId, { $pull: { friends: userId } });

    // 2️⃣ Delete all FriendRequest documents between these users
    await FriendRequest.deleteMany({
      $or: [
        { sender: userId, recipient: friendId },
        { sender: friendId, recipient: userId }
      ]
    });

    res.json({ success: true, message: "Unfriended successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to unfriend" });
  }
});

export default router;

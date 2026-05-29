import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { v2 as cloudinary } from "cloudinary";

const SEED_EMAIL_SUFFIX = "@seed.linkedin.local";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const userSchema = new mongoose.Schema(
  {
    fullName: String,
    email: { type: String, unique: true },
    password: String,
    headline: String,
    location: String,
    company: String,
    avatarUrl: String,
    avatarPublicId: String,
    coverImageUrl: String,
    coverPublicId: String,
  },
  { timestamps: true }
);

const postSchema = new mongoose.Schema(
  {
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    content: String,
    imageUrl: String,
    imagePublicId: String,
    likesCount: Number,
    likedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    commentsCount: Number,
    repostsCount: Number,
    isPromoted: Boolean,
    likedByLabel: String,
  },
  { timestamps: true }
);

const commentSchema = new mongoose.Schema(
  {
    post: { type: mongoose.Schema.Types.ObjectId, ref: "Post", index: true },
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    content: String,
  },
  { timestamps: true }
);

const followSchema = new mongoose.Schema(
  {
    follower: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    following: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);
followSchema.index({ follower: 1, following: 1 }, { unique: true });

const User = mongoose.models.User || mongoose.model("User", userSchema);
const Post = mongoose.models.Post || mongoose.model("Post", postSchema);
const Comment =
  mongoose.models.Comment || mongoose.model("Comment", commentSchema);
const Follow =
  mongoose.models.Follow || mongoose.model("Follow", followSchema);

const SEED_USERS = [
  {
    slug: "utkarsh",
    fullName: "Utkarsh Singh",
    headline: "Software Engineer | Ctrl+C & Ctrl+V Specialist",
    location: "Ludhiana, Punjab",
    company: "Gulzar Group of Institutes",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400",
    cover: "https://images.unsplash.com/photo-1557683316-973673baf926?w=800",
  },
  {
    slug: "rishabh",
    fullName: "Rishabh Dahale",
    headline: "Full Stack Developer | Open Source Enthusiast",
    location: "Pune, Maharashtra",
    company: "Tech Mahindra",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400",
    cover: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800",
  },
  {
    slug: "priya",
    fullName: "Priya Sharma",
    headline: "Product Manager | Building things people love",
    location: "Bangalore, Karnataka",
    company: "Flipkart",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400",
    cover: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800",
  },
  {
    slug: "aditya",
    fullName: "Aditya Bhat",
    headline: "Data Scientist | ML & AI",
    location: "Hyderabad, Telangana",
    company: "Microsoft",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400",
    cover: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800",
  },
  {
    slug: "ananya",
    fullName: "Ananya Patel",
    headline: "UX Designer | Crafting delightful experiences",
    location: "Ahmedabad, Gujarat",
    company: "Zomato",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400",
    cover: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=800",
  },
  {
    slug: "vikram",
    fullName: "Vikram Reddy",
    headline: "DevOps Engineer | Cloud & Kubernetes",
    location: "Chennai, Tamil Nadu",
    company: "Amazon",
    avatar: "https://images.unsplash.com/photo-1519345182560-3f2917c472ef?w=400",
    cover: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800",
  },
];

async function uploadSeed(url, folder, publicId) {
  const result = await cloudinary.uploader.upload(url, {
    folder: `linkedin/seed/${folder}`,
    public_id: publicId,
    overwrite: true,
    resource_type: "image",
  });
  return { url: result.secure_url, publicId: result.public_id };
}

async function main() {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is required");
  }
  const missingCloudinary = [
    !process.env.CLOUDINARY_CLOUD_NAME && "CLOUDINARY_CLOUD_NAME",
    !process.env.CLOUDINARY_API_KEY && "CLOUDINARY_API_KEY",
    !process.env.CLOUDINARY_API_SECRET && "CLOUDINARY_API_SECRET",
  ].filter(Boolean);

  if (missingCloudinary.length) {
    throw new Error(
      `Missing Cloudinary env vars: ${missingCloudinary.join(", ")}. ` +
        "Check .env — the cloud name key must be CLOUDINARY_CLOUD_NAME (not CLOUD_NAME)."
    );
  }

  await mongoose.connect(process.env.MONGODB_URI);
  console.log("Connected to MongoDB");

  const seedUsers = await User.find({
    email: { $regex: /@seed\.linkedin\.local$/i },
  });
  const seedUserIds = seedUsers.map((u) => u._id);
  const seedPosts = await Post.find({ author: { $in: seedUserIds } });
  const seedPostIds = seedPosts.map((p) => p._id);

  await Comment.deleteMany({
    $or: [
      { post: { $in: seedPostIds } },
      { author: { $in: seedUserIds } },
    ],
  });
  await Follow.deleteMany({
    $or: [
      { follower: { $in: seedUserIds } },
      { following: { $in: seedUserIds } },
    ],
  });
  await Post.deleteMany({ author: { $in: seedUserIds } });
  await User.deleteMany({ _id: { $in: seedUserIds } });
  console.log("Cleared previous seed data");

  const hashedPassword = await bcrypt.hash("password123", 10);
  const createdUsers = [];

  for (const seed of SEED_USERS) {
    const avatar = await uploadSeed(
      seed.avatar,
      "avatars",
      `seed-avatar-${seed.slug}`
    );
    const cover = await uploadSeed(
      seed.cover,
      "covers",
      `seed-cover-${seed.slug}`
    );

    const user = await User.create({
      fullName: seed.fullName,
      email: `${seed.slug}${SEED_EMAIL_SUFFIX}`,
      password: hashedPassword,
      headline: seed.headline,
      location: seed.location,
      company: seed.company,
      avatarUrl: avatar.url,
      avatarPublicId: avatar.publicId,
      coverImageUrl: cover.url,
      coverPublicId: cover.publicId,
    });
    createdUsers.push({ user, seed });
    console.log(`Created user: ${seed.fullName}`);
  }

  const postTemplates = [
    {
      authorIndex: 1,
      content:
        "Excited to share that our team just shipped a major feature! 🚀 Grateful for everyone who contributed. The journey from idea to production taught us so much about collaboration and iteration.\n\nKey learnings:\n• Start with user research\n• Ship early, iterate fast\n• Celebrate small wins\n\n...more",
      likes: 55,
      comments: 2,
      reposts: 9,
      likedBy: "Aditya Bhat likes this",
      image: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800",
    },
    {
      authorIndex: 0,
      content:
        "Just wrapped up an amazing hackathon weekend! Built a real-time collaboration tool with my team. Sleep is optional when you're passionate about what you build. 💻",
      likes: 42,
      comments: 5,
      reposts: 3,
    },
    {
      authorIndex: 2,
      content:
        "Product tip of the day: Talk to your users before you write a single line of code. The best features come from understanding real pain points.",
      likes: 128,
      comments: 14,
      reposts: 22,
    },
    {
      authorIndex: 3,
      content:
        "Published a new article on building ML pipelines at scale. Link in comments for those interested in MLOps best practices.",
      likes: 89,
      comments: 11,
      reposts: 7,
      image: "https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=800",
    },
    {
      authorIndex: 4,
      content:
        "Design systems aren't just about components — they're about creating a shared language between design and engineering. Here's how we aligned our team...",
      likes: 67,
      comments: 8,
      reposts: 4,
      image: "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800",
    },
    {
      authorIndex: 5,
      content:
        "Migrating to Kubernetes doesn't have to be painful. We reduced deployment time by 60% with these CI/CD improvements.",
      likes: 34,
      comments: 6,
      reposts: 2,
    },
    {
      authorIndex: 0,
      content: "Happy to connect with fellow developers in the Punjab tech community! 🙌",
      likes: 21,
      comments: 3,
      reposts: 1,
    },
    {
      authorIndex: 2,
      content:
        "We're hiring! Looking for passionate PMs who want to shape the future of e-commerce in India. DM me if interested.",
      likes: 156,
      comments: 28,
      reposts: 45,
      isPromoted: true,
    },
    {
      authorIndex: 1,
      content:
        "Open source contribution guide: Pick a good-first-issue, read the CONTRIBUTING.md, ask questions early, and don't be afraid to fail. The community is here to help.",
      likes: 73,
      comments: 9,
      reposts: 12,
    },
    {
      authorIndex: 3,
      content:
        "Attended an incredible AI conference this week. The future of responsible AI is being built right now, and India is playing a huge role.",
      likes: 95,
      comments: 7,
      reposts: 8,
      image: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800",
    },
    {
      authorIndex: 4,
      content: "Minimalism in UI isn't about removing features — it's about removing friction.",
      likes: 201,
      comments: 19,
      reposts: 31,
    },
    {
      authorIndex: 5,
      content:
        "Infrastructure as code saved us during our last incident. Terraform + proper monitoring = sleep at night. 😴",
      likes: 48,
      comments: 4,
      reposts: 6,
    },
  ];

  for (let i = 0; i < postTemplates.length; i++) {
    const t = postTemplates[i];
    const { user } = createdUsers[t.authorIndex];
    let imageUrl;
    let imagePublicId;

    if (t.image) {
      const img = await uploadSeed(t.image, "posts", `seed-post-${i}`);
      imageUrl = img.url;
      imagePublicId = img.publicId;
    }

    const post = await Post.create({
      author: user._id,
      content: t.content,
      imageUrl,
      imagePublicId,
      likesCount: t.likes ?? 0,
      likedBy: [],
      commentsCount: 0,
      repostsCount: t.reposts ?? 0,
      isPromoted: t.isPromoted ?? false,
      likedByLabel: t.likedBy,
    });

    const commentCount = t.comments ?? 0;
    if (commentCount > 0) {
      const commenter =
        createdUsers[(t.authorIndex + 1) % createdUsers.length].user;
      const toCreate = Math.min(commentCount, 2);
      for (let c = 0; c < toCreate; c++) {
        await Comment.create({
          post: post._id,
          author: commenter._id,
          content:
            c === 0
              ? "Great insight — thanks for sharing!"
              : "Fully agree with this.",
        });
      }
      await Post.updateOne(
        { _id: post._id },
        { commentsCount: toCreate }
      );
    }
  }

  console.log(`Created ${postTemplates.length} posts`);
  console.log("Seed complete! Demo login: utkarsh@seed.linkedin.local / password123");
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

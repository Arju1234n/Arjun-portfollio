import mongoose, { Document, Schema } from 'mongoose';

export interface IProfile extends Document {
  name: string;
  headline: string;
  bio: string;
  avatar?: string;
  avatarPublicId?: string;
  location?: string;
  available: boolean;
  resumeUrl?: string;
  socials: {
    github?: string;
    linkedin?: string;
    twitter?: string;
    email?: string;
  };
}

const profileSchema = new Schema<IProfile>(
  {
    name: { type: String, required: true, trim: true, default: 'Arjun Gond' },
    headline: {
      type: String,
      required: true,
      trim: true,
      default: 'Building the Future with Code & AI.',
    },
    bio: {
      type: String,
      required: true,
      default:
        "I'm a Computer Science Engineering student passionate about Software Engineering, Generative AI and Cloud Technologies. I enjoy turning ideas into real-world products.",
    },
    avatar: { type: String, default: '' },
    avatarPublicId: { type: String, default: '' },
    location: { type: String, default: 'Bihar, India' },
    available: { type: Boolean, default: false },
    resumeUrl: { type: String, default: '' },
    socials: {
      github: { type: String, default: 'https://github.com/Arju1234n' },
      linkedin: { type: String, default: 'https://www.linkedin.com/in/arjun-k-35990b21b/' },
      twitter: { type: String, default: 'https://x.com/ArjunGondDev' },
      email: { type: String, default: 'kumararjun5230@gmail.com' },
    },
  },
  { timestamps: true }
);

export const Profile = mongoose.model<IProfile>('Profile', profileSchema);

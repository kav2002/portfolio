import mongoose from 'mongoose';

const ChunkSchema = new mongoose.Schema({
  text: {
    type: String,
    required: true
  },
  embedding: {
    type: [Number],
    required: true
  },
  metadata: {
    source: {
      type: String, // e.g. "Resume", "Projects", "Skills"
      required: true
    },
    filename: {
      type: String, // e.g. "resume.txt"
      required: true
    }
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const Chunk = mongoose.model('Chunk', ChunkSchema);
export default Chunk;

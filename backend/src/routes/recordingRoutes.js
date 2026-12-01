import express from 'express';
import {
  startRecording,
  addGPSPoint,
  pauseRecording,
  stopRecording,
  getRecordings,
  downloadGPX
} from '../controllers/recordingController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, getRecordings);
router.post('/start', protect, startRecording);
router.post('/:recordingId/points', protect, addGPSPoint);
router.put('/:recordingId/pause', protect, pauseRecording);
router.put('/:recordingId/stop', protect, stopRecording);
router.get('/:recordingId/gpx', protect, downloadGPX);

export default router;

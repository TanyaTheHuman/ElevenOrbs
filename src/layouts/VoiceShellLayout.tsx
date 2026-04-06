import { Outlet, useLocation, useNavigate } from "react-router-dom";
import SegmentedControl from "../components/SegmentedControl";
import {
  PATH_PITCH_ORB,
  PATH_TONE_GRID,
  VOICE_EXPERIENCE_SEGMENTS,
  experienceIdFromPath,
  type VoiceExperienceId,
} from "../lib/voiceExperienceSegments";

/**
 * Single persistent segmented control + outlet so switching routes does not unmount the control.
 */
export default function VoiceShellLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const active = experienceIdFromPath(location.pathname);

  const onExperienceChange = (id: VoiceExperienceId) => {
    navigate(id === "toneGrid" ? PATH_TONE_GRID : PATH_PITCH_ORB);
  };

  return (
    <div className="voice-shell">
      <header className="voice-shell__header">
        <SegmentedControl<VoiceExperienceId>
          value={active}
          onChange={onExperienceChange}
          segments={VOICE_EXPERIENCE_SEGMENTS}
          ariaLabel="Voice experience"
        />
      </header>
      <main className="voice-shell__main">
        <Outlet />
      </main>
    </div>
  );
}

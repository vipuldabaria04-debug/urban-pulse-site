import Intro from "@/components/urban/Intro";
import PitchDashboard from "@/components/urban/PitchDashboard";
import InsideTheTechnology from "@/components/urban/InsideTheTechnology";
import FromTheRealWorld from "@/components/urban/FromTheRealWorld";
import TryTheTile from "@/components/urban/TryTheTile";
import PitchWinner from "@/components/urban/PitchWinner";
import PitchEnd from "@/components/urban/PitchEnd";

export default function Page() {
  return (
    <main>
      <Intro />
      <PitchDashboard />
      <InsideTheTechnology />
      <FromTheRealWorld />
      <TryTheTile />
      <PitchWinner />
      <PitchEnd />
    </main>
  );
}

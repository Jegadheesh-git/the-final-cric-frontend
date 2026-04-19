import BallTracking from "./BallTracking";

export default function ReleaseTrajectoryPicker({ ball, setBall }) {
  const handleBowlerReleaseChange = (coords) => {
    setBall((prev) => ({
      ...prev,
      release: {
        ...prev.release,
        bowler_release_x: coords.x,
        bowler_release_y: coords.y,
      },
    }));
  };

  const handleTrajectoryChange = (coords) => {
    setBall((prev) => ({
      ...prev,
      trajectory: {
        x: coords.x,
        y: coords.y,
      },
    }));
  };

  return (
    <div className="mt-4 grid grid-cols-1 gap-4">
      <div>
        <BallTracking
          imageUrl="https://i.imgur.com/c1RIRh4.jpeg"
          width={250}
          height={250}
          ballSize={10}
          onCoordinateChange={handleTrajectoryChange}
          position={{
            x: ball.trajectory?.x ?? null,
            y: ball.trajectory?.y ?? null,
          }}
        />
      </div>

      <div>
        <BallTracking
          imageUrl="https://i.imgur.com/EHa8Yfw.jpeg"
          width={250}
          height={250}
          ballSize={10}
          onCoordinateChange={handleBowlerReleaseChange}
          position={{
            x: ball.release?.bowler_release_x ?? null,
            y: ball.release?.bowler_release_y ?? null,
          }}
        />
      </div>
    </div>
  );
}

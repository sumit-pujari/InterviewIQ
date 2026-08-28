import React from "react";
import {Heat} from '@alptugidin/react-circular-progress-bar'

function Timer({ timeLeft, totalTime }) {
  const safeTotalTime = totalTime || 1;
  const secondsLeft = Math.max(0, Math.ceil(timeLeft));
  const percentage = Math.round((secondsLeft / safeTotalTime) * 100);

  return (
    <div className="relative w-24 h-16">
      <Heat
        progress={percentage}
        range={{ from: 0, to: 100 }}
        showValue={false}
        revertBackground={false}
        text=""
        sx={{
          barWidth: 5,
          bgColor: '#dadada',
          shape: 'half',
          loadingTime: 1000,
          strokeLinecap: 'round',
          intersectionEnabled: true
        }}
      />
      <div className="absolute inset-x-0 bottom-0 flex flex-col items-center leading-none">
        <span className="text-lg font-bold text-gray-900">{secondsLeft}</span>
        <span className="mt-1 text-[11px] font-medium text-gray-500">sec</span>
      </div>
    </div>
  );
}

export default Timer;
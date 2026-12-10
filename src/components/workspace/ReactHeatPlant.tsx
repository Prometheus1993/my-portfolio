import { HEAT_PLANT_SITE } from "./heatPlantSite";

// The real Nieuw Zuid plant has a low hall and a tall folded-steel chimney, represented in map geometry.
const CONNECTIONS = ["M230 425H140V220L55 135", "M240 425H95L30 490", "M260 425V520H440L555 450"];

export default function ReactHeatPlant() {
  return (
    <svg viewBox={`0 0 ${HEAT_PLANT_SITE.width} ${HEAT_PLANT_SITE.height}`} fill="none" aria-hidden="true" focusable="false" className="wos-react-heat-plant">
      <g className="wos-heat-plant-yard">
        <path d="M90 275 340 250 430 410 380 510 130 490Z" fill="transparent" />
        <g stroke="#435c67" strokeWidth="4" strokeLinejoin="round">
          {CONNECTIONS.map((d) => <path key={d} d={d} />)}
        </g>
        <g stroke="#61dafb" strokeWidth="4" strokeLinejoin="round">
          {CONNECTIONS.map((d) => <path key={d} d={d} pathLength="1" strokeDasharray="1" className="wos-heat-flow" />)}
        </g>
        <g stroke="#5d7c88" strokeWidth="3" strokeLinejoin="round">
          <path d="m125 340 225-30 45 120-225 30Z" fill="#203742" />
          <path d="m170 460 225-30v16l-225 30Z" fill="#152731" />
          <path d="m125 340 45 120v16l-45-120Z" fill="#192f3a" />
          <path d="m150 355 170-22 29 77-170 22Z" fill="#2a4653" />
          {[0, 1, 2, 3, 4].map((index) => <path key={index} d={`m${163 + index * 31} ${365 - index * 4} 20 52`} opacity=".45" />)}
          <path d="m315 320 14-203 35-20 15 224-25 54Z" fill="#304e5c" />
          <path d="m329 117 25 27 10-47m-10 47v231m-25-258 25 27 25 177-25 54-39-55Z" fill="#203a47" />
          <path d="m329 117 25 27 10-47Z" fill="#557a8a" />
          <path d="m337 119 18 6 5-17-18 6Z" fill="#111e27" />
          <path d="m354 144 13 101-13 130" stroke="#7295a3" opacity=".6" />
        </g>
        <path className="wos-heat-core" d="m170 450 205-27m-46-306 25 27v231" stroke="#8ca9b6" strokeWidth="4" />
        <g fill="#182f3a" stroke="#668591" strokeWidth="3">
          <circle cx="140" cy="220" r="8" />
          <circle cx="95" cy="425" r="8" />
          <circle cx="440" cy="520" r="8" />
        </g>
      </g>
    </svg>
  );
}

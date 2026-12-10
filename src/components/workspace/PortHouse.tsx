import { PORT_HOUSE_SITE } from "./portHouseSite";

/** The old fire station below the faceted, ship-shaped glass addition. */
export default function PortHouse() {
  return (
    <svg viewBox={`0 0 ${PORT_HOUSE_SITE.width} ${PORT_HOUSE_SITE.height}`} fill="none" aria-hidden="true" focusable="false" className="wos-port-house">
      <g className="wos-port-house-yard" strokeLinejoin="round">
        <path d="M80 90H465V270H80Z" fill="transparent" />
        <g stroke="#59757c" strokeWidth="2">
          <path d="M130 150h230v100H130Z" fill="#34474d" />
          <path d="M130 250h230v12H130Z" fill="#1a2b32" />
          <path d="M165 176h160v48H165Z" fill="#162730" />
          <path d="M125 146h240v19H125Zm0 85h240v19H125Z" fill="#49616a" />
          <path d="M130 165h28v66h-28Zm202 0h28v66h-28Z" fill="#3b535d" />
          {[145, 177, 209, 241, 273, 305, 337].map((x) => <path key={x} d={`M${x} 239v7m0-88v-7`} stroke="#9eb3b6" strokeWidth="5" />)}
          <path d="m181 156 13 40h17l-10-43m105-18-7 61h15l12-63" fill="#566e74" />
        </g>
        <g stroke="#6b919b" strokeWidth="2.5">
          <path d="m70 110 290-40 110 50-290 45Z" fill="#2a4855" />
          <path className="wos-backend-facet" d="m70 110 103-14 7 69Z" fill="#355d6b" />
          <path className="wos-backend-facet" d="m173 96 72-10-65 79Z" fill="#496c78" />
          <path className="wos-backend-facet" d="m245 86 70 58-135 21Z" fill="#2d5363" />
          <path className="wos-backend-facet" d="m245 86 115-16-45 74Z" fill="#456875" />
          <path className="wos-backend-facet" d="m360 70 110 50-155 24Z" fill="#385b68" />
          <path d="m70 110 110 55 290-45-6 16-285 45-105-52Z" fill="#203c48" />
          <path d="m180 165-1 16m136-37-1 16m80-29-2 17" stroke="#668992" />
        </g>
        <path className="wos-backend-light" d="m70 110 110 55 290-45m-330 128h209" stroke="#8ba9b2" strokeWidth="3" />
      </g>
    </svg>
  );
}

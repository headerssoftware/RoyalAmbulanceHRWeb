import { AmbulanceScene } from './AmbulanceScene';
import { Heartbeat } from './Heartbeat';

/** Brand panel beside the login form (large screens only). */
export function LoginShowcase() {
  return (
    <section className="relative hidden flex-col overflow-hidden bg-[linear-gradient(160deg,#e02a45_0%,#c8102e_45%,#980c23_100%)] text-white lg:flex">
      <div className="page-enter relative z-10 px-10 pt-12 xl:px-16 xl:pt-16">
        <h2 className="max-w-xl text-4xl leading-[1.12] font-semibold tracking-tight xl:text-5xl">
          Care on the road. <span className="block text-[#ffd873]">Payroll on time.</span>
        </h2>
        <Heartbeat />
      </div>
      <div className="relative min-h-0 flex-1">
        <AmbulanceScene />
      </div>
    </section>
  );
}

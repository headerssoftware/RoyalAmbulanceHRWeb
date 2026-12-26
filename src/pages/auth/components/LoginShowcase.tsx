import { Icon, type IconName } from '../../../components/common';
import { AmbulanceScene } from './AmbulanceScene';

const features: { icon: IconName; label: string }[] = [
  { icon: 'clock', label: 'Overtime' },
  { icon: 'calendar', label: 'Unpaid leave' },
  { icon: 'file', label: 'Payslips' },
];

/** Brand panel beside the login form (large screens only). */
export function LoginShowcase() {
  return (
    <section className="relative hidden flex-col overflow-hidden bg-[linear-gradient(160deg,#e02a45_0%,#c8102e_45%,#980c23_100%)] text-white lg:flex">
      <div className="page-enter relative z-10 px-10 pt-12 xl:px-16 xl:pt-16">
        <h2 className="max-w-xl text-4xl leading-[1.12] font-semibold tracking-tight xl:text-5xl">
          Care on the road. <span className="block text-[#ffd873]">Payroll on time.</span>
        </h2>
        <ul className="mt-6 flex flex-wrap gap-2.5">
          {features.map((f) => (
            <li key={f.label} className="flex items-center gap-2 rounded-lg border border-white/25 bg-white/15 px-3 py-2 text-sm font-medium">
              <Icon name={f.icon} size={16} className="text-[#ffd873]" />
              {f.label}
            </li>
          ))}
        </ul>
      </div>
      <div className="relative min-h-0 flex-1">
        <AmbulanceScene />
      </div>
    </section>
  );
}

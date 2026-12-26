import { ArrowRight } from 'lucide-react';
import type { IntroPhase } from '../three/introChoreography';

interface ProfileDockProps {
  introPhase: IntroPhase;
  onEnterCompanyProfile: () => void;
}

export function ProfileDock({
  introPhase,
  onEnterCompanyProfile,
}: ProfileDockProps) {
  return (
    <div className="absolute bottom-[max(1.25rem,env(safe-area-inset-bottom))] sm:bottom-7 left-1/2 z-20 w-max max-w-[calc(100vw-2rem)] -translate-x-1/2">
      <button
        type="button"
        onClick={onEnterCompanyProfile}
        data-testid="enter-company-profile-button"
        className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-xl bg-[#F0EDE5] px-5 sm:px-6 py-3 text-sm font-semibold text-[#004643] shadow-xl whitespace-nowrap cursor-pointer transition-all duration-150 hover:bg-white hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F0EDE5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#011A19]"
      >
        <span>
          {introPhase === 'interactive'
            ? 'Explore Company Profile'
            : 'Enter Company Profile'}
        </span>
        <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
      </button>
    </div>
  );
}

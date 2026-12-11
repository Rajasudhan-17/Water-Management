import React from 'react';
import { Compass } from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="flex items-center justify-center min-h-[60vh] max-w-xl mx-auto">
      <div className="w-full">
        <EmptyState
          icon={Compass}
          title="404 — Campus Water Route Not Found"
          description="The requested water operations navigation path or block asset does not exist in the institutional topology."
          badge="Page Not Found"
          badgeVariant="slate"
          actionLabel="Return to Operations Dashboard"
          onAction={() => window.location.href = '/'}
        />
      </div>
    </div>
  );
};

import React from 'react';
import {
  CriticalAlertsPanelWidget,
  RelatedEventsTimelineWidget,
} from '../components/adaptive/SpecializedModules';
import { ServerStatusWidget, SystemHealthWidget } from '../components/dashboard/OperationsWidgets';

export function EventTimelinePage() {
  return (
    <div className="grid grid-cols-12 gap-4">
      <div className="col-span-12 xl:col-span-6 glass-card rounded-2xl p-5">
        <SystemHealthWidget />
      </div>
      <div className="col-span-12 xl:col-span-6 glass-card rounded-2xl p-5">
        <ServerStatusWidget />
      </div>
      <div className="col-span-12 glass-card-highlight rounded-2xl p-5">
        <CriticalAlertsPanelWidget />
      </div>
      <div className="col-span-12 glass-card rounded-2xl p-5">
        <RelatedEventsTimelineWidget />
      </div>
    </div>
  );
}

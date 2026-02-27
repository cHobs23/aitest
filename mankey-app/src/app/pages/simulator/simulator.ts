import { Component, inject, signal } from '@angular/core';
import { ScrollSimulatorService } from '../../services/scroll-simulator.service';
import { EquipmentSetupComponent } from '../../components/equipment-setup/equipment-setup';
import { EquipmentCardComponent } from '../../components/equipment-card/equipment-card';
import { ScrollControlsComponent } from '../../components/scroll-controls/scroll-controls';
import { ScrollHistoryComponent } from '../../components/scroll-history/scroll-history';

@Component({
  selector: 'app-simulator',
  imports: [
    EquipmentSetupComponent,
    EquipmentCardComponent,
    ScrollControlsComponent,
    ScrollHistoryComponent,
  ],
  templateUrl: './simulator.html',
  styleUrl: './simulator.css',
})
export class SimulatorPage {
  readonly svc = inject(ScrollSimulatorService);
  readonly equipment = this.svc.equipment;
}

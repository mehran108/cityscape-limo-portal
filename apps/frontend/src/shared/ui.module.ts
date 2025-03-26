import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

//Import PrimeNG modules
import { AutoCompleteModule } from 'primeng/autocomplete';
import { CalendarModule } from 'primeng/calendar';
import { CheckboxModule } from 'primeng/checkbox';
import { DropdownModule } from 'primeng/dropdown';
import { InputSwitchModule } from 'primeng/inputswitch';
import { MultiSelectModule } from 'primeng/multiselect';
import { SelectButtonModule } from 'primeng/selectbutton';
import { ToolbarModule } from 'primeng/toolbar';
import { PaginatorModule } from 'primeng/paginator';
import { AccordionModule } from 'primeng/accordion';
import { CardModule } from 'primeng/card';
import { TabViewModule } from 'primeng/tabview';
import { DialogModule } from 'primeng/dialog';
import { SidebarModule } from 'primeng/sidebar';
import { TooltipModule } from 'primeng/tooltip';
import { ToastModule } from 'primeng/toast';
import { ChipModule } from 'primeng/chip';
import { RadioButtonModule } from 'primeng/radiobutton';
import { ReactiveFormsModule } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { AvatarModule } from 'primeng/avatar';
import { TreeModule } from 'primeng/tree';
import { ToggleButtonModule } from 'primeng/togglebutton';
import { SplitterModule } from 'primeng/splitter';
import { TreeSelectModule } from 'primeng/treeselect';
import { OverlayPanelModule } from 'primeng/overlaypanel';
import { DockModule } from 'primeng/dock';
import { PanelModule } from 'primeng/panel';
import { ConfirmationService, TreeDragDropService } from 'primeng/api';
import { MessageService } from 'primeng/api';
import { ImageModule } from 'primeng/image';
import { OrganizationChartModule } from 'primeng/organizationchart';
import { FilterService } from 'primeng/api';
import { TableModule } from 'primeng/table';
import { SkeletonModule } from 'primeng/skeleton';
import { DialogService } from 'primeng/dynamicdialog';
import { PanelMenuModule } from 'primeng/panelmenu';
import { StepperModule } from 'primeng/stepper';
import { SplitButtonModule } from 'primeng/splitbutton';
import { ScrollTopModule } from 'primeng/scrolltop';
import { BadgeModule } from 'primeng/badge';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { FileUploadModule } from 'primeng/fileupload';
import { MenuModule } from 'primeng/menu';
import { ListboxModule } from 'primeng/listbox';

import { Select } from 'primeng/select';
import { ButtonModule } from 'primeng/button';
import { ConfirmDialog } from 'primeng/confirmdialog';

import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { InputTextarea } from 'primeng/inputtextarea';
import { InputNumberModule } from 'primeng/inputnumber';
import { ProgressBarModule } from 'primeng/progressbar';
import { StepsModule } from 'primeng/steps';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    AutoCompleteModule,
    CalendarModule,
    CheckboxModule,
    DropdownModule,
    InputSwitchModule,
    MultiSelectModule,
    Select,
    SelectButtonModule,
    ButtonModule,
    PaginatorModule,
    AccordionModule,
    CardModule,
    ToolbarModule,
    TabViewModule,
    DialogModule,
    SidebarModule,
    ToastModule,
    ChipModule,
    TooltipModule,
    ReactiveFormsModule,
    RadioButtonModule,
    InputTextModule,
    AvatarModule,
    TreeModule,
    ToggleButtonModule,
    SplitterModule,
    SplitButtonModule,
    TreeSelectModule,
    OverlayPanelModule,
    DockModule,
    PanelModule,
    ImageModule,
    OrganizationChartModule,
    TableModule,
    SkeletonModule,
    PanelMenuModule,
    StepperModule,
    FileUploadModule,
    ScrollTopModule,
    BadgeModule,
    IconFieldModule,
    InputIconModule,
    MenuModule,
    ListboxModule,
    ConfirmDialog,
    InputTextarea,
    ProgressSpinnerModule,
    ConfirmDialogModule,
    StepsModule,
    ProgressBarModule,
    InputNumberModule
  ],
  declarations: [
    
  ],
  exports: [
    FormsModule,
    AutoCompleteModule,
    CalendarModule,
    CheckboxModule,
    DropdownModule,
    InputSwitchModule,
    MultiSelectModule,
    Select,
    SelectButtonModule,
    ButtonModule,
    PaginatorModule,
    AccordionModule,
    CardModule,
    ToolbarModule,
    TabViewModule,
    DialogModule,
    SidebarModule,
    ToastModule,
    ChipModule,
    TooltipModule,
    ReactiveFormsModule,
    RadioButtonModule,
    InputTextModule,
    AvatarModule,
    TreeModule,
    ToggleButtonModule,
    SplitterModule,
    SplitButtonModule,
    TreeSelectModule,
    OverlayPanelModule,
    DockModule,
    PanelModule,
    ImageModule,
    OrganizationChartModule,
    TableModule,
    SkeletonModule,
    PanelMenuModule,
    StepperModule,
    FileUploadModule,
    ScrollTopModule,
    BadgeModule,
    IconFieldModule,
    InputIconModule,
    MenuModule,
    ListboxModule,
    ConfirmDialog,
    StepsModule,
    ProgressBarModule,
    InputNumberModule,
    ProgressSpinnerModule
  ],
  providers: [
    TreeDragDropService,
    MessageService,
    FilterService,
    DialogService,
    ConfirmationService
  ],
})
export class UIModule {}

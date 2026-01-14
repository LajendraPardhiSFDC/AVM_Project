import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';

export interface FilterField {
  name: string;
  label: string;
  type: 'text' | 'select' | 'date' | 'number';
  options?: Array<{ value: any; label: string }>;
  placeholder?: string;
}

@Component({
  selector: 'app-filter',
  templateUrl: './filter.component.html',
  styleUrls: ['./filter.component.css']
})
export class FilterComponent implements OnInit {
  @Input() fields: FilterField[] = [];
  @Output() filterChange = new EventEmitter<any>();
  @Output() filterReset = new EventEmitter<void>();

  filterForm: FormGroup;
  isExpanded = false;

  constructor(private fb: FormBuilder) {
    this.filterForm = this.fb.group({});
  }

  ngOnInit(): void {
    this.initializeForm();
  }

  private initializeForm(): void {
    const formControls: any = {};
    this.fields.forEach(field => {
      formControls[field.name] = [''];
    });
    this.filterForm = this.fb.group(formControls);
  }

  toggleFilter(): void {
    this.isExpanded = !this.isExpanded;
  }

  applyFilter(): void {
    const filterValues = this.filterForm.value;
    this.filterChange.emit(filterValues);
  }

  resetFilter(): void {
    this.filterForm.reset();
    this.filterReset.emit();
  }

  getFieldValue(field: FilterField): any {
    return this.filterForm.get(field.name)?.value;
  }

  hasActiveFilters(): boolean {
    const values = this.filterForm.value;
    return Object.values(values).some(value => value !== '' && value !== null && value !== undefined);
  }
}

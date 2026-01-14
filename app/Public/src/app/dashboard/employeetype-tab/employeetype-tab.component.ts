import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { EmployeeTypeService, EmployeeType } from '../../../services/employeetype.service';
import { FilterField } from '../../shared/filter/filter.component';

@Component({
  selector: 'app-employeetype-tab',
  templateUrl: './employeetype-tab.component.html',
  styleUrls: ['./employeetype-tab.component.css']
})
export class EmployeetypeTabComponent implements OnInit {
  filteredEmployeeTypes: EmployeeType[] = [];
  allEmployeeTypes: EmployeeType[] = [];
  employeeTypeForm: FormGroup;
  isEditing = false;
  loading = false;
  errorMessage = '';
  successMessage = '';
  showForm = false;
  activeFilters: any = {};

  filterFields: FilterField[] = [
    {
      name: 'employeeTypeName',
      label: 'Employee Type Name',
      type: 'text',
      placeholder: 'Search by employee type name'
    }
  ];

  constructor(
    private employeeTypeService: EmployeeTypeService,
    private fb: FormBuilder
  ) {
    this.employeeTypeForm = this.fb.group({
      employeeTypeId: [null],
      employeeTypeName: ['', [Validators.required]]
    });
  }

  ngOnInit(): void {
    this.loadEmployeeTypes();
  }

  loadEmployeeTypes(): void {
    this.loading = true;
    this.employeeTypeService.getAllEmployeeTypes().subscribe({
      next: (data) => {
        this.allEmployeeTypes = data;
        this.applyFilters();
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = 'Error loading employee types: ' + (error.error?.message || 'Unknown error');
        this.loading = false;
      }
    });
  }

  toggleForm(): void {
    this.showForm = !this.showForm;
    if (!this.showForm) {
      this.resetForm();
    }
  }

  editEmployeeType(employeeType: EmployeeType): void {
    this.isEditing = true;
    this.showForm = true;
    this.employeeTypeForm.patchValue({
      employeeTypeId: employeeType.employeeTypeId,
      employeeTypeName: employeeType.employeeTypeName || ''
    });
  }

  saveEmployeeType(): void {
    if (this.employeeTypeForm.valid) {
      this.loading = true;
      this.errorMessage = '';
      this.successMessage = '';

      const employeeTypeData = this.employeeTypeForm.value;
      
      if (employeeTypeData.employeeTypeId) {
        this.employeeTypeService.updateEmployeeType(employeeTypeData.employeeTypeId, employeeTypeData).subscribe({
          next: () => {
            this.successMessage = 'Employee type updated successfully!';
            this.loadEmployeeTypes();
            this.resetForm();
            this.loading = false;
            setTimeout(() => this.successMessage = '', 3000);
          },
          error: (error) => {
            this.errorMessage = 'Error updating employee type: ' + (error.error?.message || 'Unknown error');
            this.loading = false;
          }
        });
      } else {
        this.employeeTypeService.saveEmployeeType(employeeTypeData).subscribe({
          next: () => {
            this.successMessage = 'Employee type created successfully!';
            this.loadEmployeeTypes();
            this.resetForm();
            this.loading = false;
            setTimeout(() => this.successMessage = '', 3000);
          },
          error: (error) => {
            this.errorMessage = 'Error creating employee type: ' + (error.error?.message || 'Unknown error');
            this.loading = false;
          }
        });
      }
    } else {
      this.errorMessage = 'Please fill in all required fields';
      this.markFormGroupTouched(this.employeeTypeForm);
    }
  }

  resetForm(): void {
    this.employeeTypeForm.reset();
    this.isEditing = false;
    this.showForm = false;
    this.errorMessage = '';
    this.successMessage = '';
  }

  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.employeeTypeForm.get(fieldName);
    return !!(field && field.invalid && field.touched);
  }

  onFilterChange(filters: any): void {
    this.activeFilters = filters;
    this.applyFilters();
  }

  onFilterReset(): void {
    this.activeFilters = {};
    this.applyFilters();
  }

  private applyFilters(): void {
    let filtered = [...this.allEmployeeTypes];

    if (this.activeFilters.employeeTypeName) {
      filtered = filtered.filter(type => 
        type.employeeTypeName?.toLowerCase().includes(this.activeFilters.employeeTypeName.toLowerCase())
      );
    }

    this.filteredEmployeeTypes = filtered;
  }

  get employeeTypes(): EmployeeType[] {
    return this.filteredEmployeeTypes;
  }

  deleteEmployeeType(employeeTypeId: number): void {
    if (confirm('Are you sure you want to delete this employee type? This action cannot be undone.')) {
      this.loading = true;
      this.errorMessage = '';
      this.successMessage = '';

      this.employeeTypeService.deleteEmployeeType(employeeTypeId).subscribe({
        next: () => {
          this.successMessage = 'Employee type deleted successfully!';
          this.loadEmployeeTypes();
          this.loading = false;
          setTimeout(() => this.successMessage = '', 3000);
        },
        error: (error) => {
          this.errorMessage = 'Error deleting employee type: ' + (error.error?.message || 'Unknown error');
          this.loading = false;
        }
      });
    }
  }
}




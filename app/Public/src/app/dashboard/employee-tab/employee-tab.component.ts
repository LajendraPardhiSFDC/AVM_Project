import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { EmployeeService, Employee } from '../../../services/employee.service';
import { BranchService } from '../../../services/branch.service';
import { EmployeeTypeService } from '../../../services/employeetype.service';
import { FilterField } from '../../shared/filter/filter.component';

@Component({
  selector: 'app-employee-tab',
  templateUrl: './employee-tab.component.html',
  styleUrls: ['./employee-tab.component.css']
})
export class EmployeeTabComponent implements OnInit {
  filteredEmployees: Employee[] = [];
  allEmployees: Employee[] = [];
  branches: any[] = [];
  employeeTypes: any[] = [];
  employeeForm: FormGroup;
  isEditing = false;
  loading = false;
  errorMessage = '';
  successMessage = '';
  showForm = false;
  activeFilters: any = {};

  filterFields: FilterField[] = [
    {
      name: 'employeeName',
      label: 'Employee Name',
      type: 'text',
      placeholder: 'Search by employee name'
    },
    {
      name: 'branchId',
      label: 'Branch',
      type: 'select',
      options: []
    },
    {
      name: 'employeeTypeId',
      label: 'Employee Type',
      type: 'select',
      options: []
    },
    {
      name: 'phone',
      label: 'Phone',
      type: 'text',
      placeholder: 'Search by phone'
    }
  ];

  constructor(
    private employeeService: EmployeeService,
    private branchService: BranchService,
    private employeeTypeService: EmployeeTypeService,
    private fb: FormBuilder
  ) {
    this.employeeForm = this.fb.group({
      employeeId: [null],
      EmpName: ['', [Validators.required]],
      EmpDoJ: [''],
      EmpAddress: [''],
      EmpPhone: [null],
      EmpDob: [''],
      branchId: [null],
      employeeTypeId: [null]
    });
  }

  ngOnInit(): void {
    this.loadEmployees();
    this.loadBranches();
    this.loadEmployeeTypes();
  }

  loadEmployees(): void {
    this.loading = true;
    this.employeeService.getAllEmployees().subscribe({
      next: (data) => {
        this.allEmployees = data;
        this.applyFilters();
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = 'Error loading employees: ' + (error.message || 'Unknown error');
        this.loading = false;
      }
    });
  }

  loadBranches(): void {
    this.branchService.getAllBranches().subscribe({
      next: (data) => {
        this.branches = data;
        this.filterFields.find(f => f.name === 'branchId')!.options = [
          { value: '', label: 'All Branches' },
          ...data.map(branch => ({ value: branch.branchId, label: branch.BraName || '' }))
        ];
      },
      error: (error) => {
        console.error('Error loading branches:', error);
      }
    });
  }

  loadEmployeeTypes(): void {
    this.employeeTypeService.getAllEmployeeTypes().subscribe({
      next: (data) => {
        this.employeeTypes = data;
        this.filterFields.find(f => f.name === 'employeeTypeId')!.options = [
          { value: '', label: 'All Employee Types' },
          ...data.map(type => ({ value: type.employeeTypeId, label: type.employeeTypeName || '' }))
        ];
      },
      error: (error) => {
        console.error('Error loading employee types:', error);
      }
    });
  }

  toggleForm(): void {
    this.showForm = !this.showForm;
    if (!this.showForm) {
      this.resetForm();
    }
  }


  editEmployee(employee: Employee): void {
    this.isEditing = true;
    this.showForm = true;
    this.employeeForm.patchValue({
      employeeId: employee.employeeId,
      EmpName: employee.EmpName || '',
      EmpDoJ: employee.EmpDoJ || '',
      EmpAddress: employee.EmpAddress || '',
      EmpPhone: employee.EmpPhone || null,
      EmpDob: employee.EmpDob || '',
      branchId: employee.branchId || null,
      employeeTypeId: employee.employeeTypeId || null
    });
  }
  

  saveEmployee(): void {
    if (this.employeeForm.valid) {
      this.loading = true;
      this.errorMessage = '';
      this.successMessage = '';

      const employeeData = this.employeeForm.value;
      
      if (employeeData.employeeId) {
        this.employeeService.updateEmployee(employeeData.employeeId, employeeData).subscribe({
          next: () => {
            this.successMessage = 'Employee updated successfully!';
            this.loadEmployees();
            this.resetForm();
            this.loading = false;
            setTimeout(() => this.successMessage = '', 3000);
          },
          error: (error) => {
            this.errorMessage = 'Error updating employee: ' + (error.error?.message || 'Unknown error');
            this.loading = false;
          }
        });
      } else {
        this.employeeService.saveEmployee(employeeData).subscribe({
          next: () => {
            this.successMessage = 'Employee created successfully!';
            this.loadEmployees();
            this.resetForm();
            this.loading = false;
            setTimeout(() => this.successMessage = '', 3000);
          },
          error: (error) => {
            this.errorMessage = 'Error creating employee: ' + (error.error?.message || 'Unknown error');
            this.loading = false;
          }
        });
      }
    } else {
      this.errorMessage = 'Please fill in all required fields';
      this.markFormGroupTouched(this.employeeForm);
    }
  }

  resetForm(): void {
    this.employeeForm.reset();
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
  trackByEmployeeId(index: number, employee: any): number {
  return employee.employeeId; // MUST be unique
}

  isFieldInvalid(fieldName: string): boolean {
    const field = this.employeeForm.get(fieldName);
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
    let filtered = [...this.allEmployees];

    if (this.activeFilters.employeeName && this.activeFilters.employeeName.trim()) {
      const searchTerm = this.activeFilters.employeeName.toLowerCase().trim();
      filtered = filtered.filter(employee => 
        employee.EmpName && employee.EmpName.toLowerCase().includes(searchTerm)
      );
    }

    if (this.activeFilters.branchId) {
      const branchId = parseInt(this.activeFilters.branchId);
      filtered = filtered.filter(employee => 
        employee.branchId === branchId
      );
    }

    if (this.activeFilters.employeeTypeId) {
      const employeeTypeId = parseInt(this.activeFilters.employeeTypeId);
      filtered = filtered.filter(employee => 
        employee.employeeTypeId === employeeTypeId
      );
    }

    if (this.activeFilters.phone && this.activeFilters.phone.trim()) {
      const phoneSearch = this.activeFilters.phone.trim();
      filtered = filtered.filter(employee => 
        employee.EmpPhone && employee.EmpPhone.toString().includes(phoneSearch)
      );
    }

    this.filteredEmployees = filtered;
  }

  get employees(): Employee[] {
    return this.filteredEmployees;
  }

  deleteEmployee(employeeId: number): void {
    if (confirm('Are you sure you want to delete this employee? This action cannot be undone.')) {
      this.loading = true;
      this.errorMessage = '';
      this.successMessage = '';

      this.employeeService.deleteEmployee(employeeId).subscribe({
        next: () => {
          this.successMessage = 'Employee deleted successfully!';
          this.loadEmployees();
          this.loading = false;
          setTimeout(() => this.successMessage = '', 3000);
        },
        error: (error) => {
          this.errorMessage = 'Error deleting employee: ' + (error.error?.message || 'Unknown error');
          this.loading = false;
        }
      });
    }
  }
}




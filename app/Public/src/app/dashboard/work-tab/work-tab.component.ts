import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormArray } from '@angular/forms';
import { WorkService, Work, WorkAssignment } from '../../../services/work.service';
import { EmployeeService } from '../../../services/employee.service';
import { BranchService } from '../../../services/branch.service';
import { FilterField } from '../../shared/filter/filter.component';

interface Employee {
  employeeId: number;
  EmpName: string;
  EmpEmail?: string;
}

interface Branch {
  branchId: number;
  BraName: string;
}

@Component({
  selector: 'app-work-tab',
  templateUrl: './work-tab.component.html',
  styleUrls: ['./work-tab.component.css']
})
export class WorkTabComponent implements OnInit {
  workList: Work[] = [];
  employees: Employee[] = [];
  branches: Branch[] = [];
  workForm: FormGroup;
  isEditing = false;
  loading = false;
  errorMessage = '';
  successMessage = '';
  showForm = false;
  filteredWorks: Work[] = [];
  allWorks: Work[] = [];
  selectedWork: Work | null = null;
  currentFilters: any = {}; // Track current filter state

  // Filter fields configuration
  filterFields: FilterField[] = [
    { name: 'title', label: 'Work Title', type: 'text' },
    { name: 'status', label: 'Status', type: 'select', options: [] },
    { name: 'branchId', label: 'Branch', type: 'select', options: [] },
    { name: 'employeeId', label: 'Employee', type: 'select', options: [] },
    { name: 'startDate', label: 'Start Date', type: 'date' },
    { name: 'endDate', label: 'End Date', type: 'date' }
  ];

  constructor(
    private workService: WorkService,
    private employeeService: EmployeeService,
    private branchService: BranchService,
    private fb: FormBuilder
  ) {
    this.workForm = this.fb.group({
      id: [null],
      title: ['', [Validators.required]],
      description: [''],
      status: ['PENDING', [Validators.required]],
      branchId: [null],
      employeeIds: this.fb.array([], Validators.required)
    });
  }

  ngOnInit(): void {
    // Initialize status options
    this.filterFields.find(f => f.name === 'status')!.options = [
      { value: 'PENDING', label: 'Pending' },
      { value: 'IN_PROGRESS', label: 'In Progress' },
      { value: 'COMPLETED', label: 'Completed' }
    ];

    this.loadWorks();
    this.loadEmployees();
    this.loadBranches();
  }

  loadWorks(): void {
    this.loading = true;
    
    this.workService.getAllWorks().subscribe({
      next: (response: any) => {
        // Handle the response format: {success: true, data: [...]}
        let data = response;
        if (response && typeof response === 'object' && response.data) {
          data = response.data;
        }
        
        this.workList = data;
        this.allWorks = data;
        this.filteredWorks = data;
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = 'Error loading works: ' + (error.error?.message || 'Unknown error');
        this.loading = false;
      }
    });
  }

  loadEmployees(): void {
    this.employeeService.getAllEmployees().subscribe({
      next: (data) => {
        this.employees = data.map(emp => ({
          employeeId: emp.employeeId || 0,
          EmpName: emp.EmpName || '',
          EmpEmail: (emp as any).EmpEmail || ''
        }));
        this.filterFields.find(f => f.name === 'employeeId')!.options = 
          this.employees.map(emp => ({ value: emp.employeeId, label: emp.EmpName }));
      },
      error: (error) => {
        console.error('Error loading employees:', error);
      }
    });
  }

  loadBranches(): void {
    this.branchService.getAllBranches().subscribe({
      next: (data) => {
        this.branches = data.map(branch => ({
          branchId: branch.branchId || 0,
          BraName: branch.BraName || ''
        }));
        this.filterFields.find(f => f.name === 'branchId')!.options = 
          this.branches.map(branch => ({ value: branch.branchId, label: branch.BraName }));
      },
      error: (error) => {
        console.error('Error loading branches:', error);
      }
    });
  }

  // Convenience getter for employeeIds FormArray
  get employeeIds(): FormArray {
    return this.workForm.get('employeeIds') as FormArray;
  }

  // Check if employee is selected
  isEmployeeSelected(employeeId: number): boolean {
    return this.employeeIds.value.includes(employeeId);
  }

  // Toggle employee selection
  toggleEmployeeSelection(employeeId: number, event: any): void {
    if (event.target.checked) {
      this.employeeIds.push(this.fb.control(employeeId));
    } else {
      const index = this.employeeIds.value.indexOf(employeeId);
      if (index > -1) {
        this.employeeIds.removeAt(index);
      }
    }
  }

  // Form validation helpers
  isFieldInvalid(fieldName: string, form: FormGroup = this.workForm): boolean {
    const field = form.get(fieldName);
    return field ? field.invalid && (field.dirty || field.touched) : false;
  }

  // Reset form
  resetForm(): void {
    this.workForm.reset({
      id: null,
      title: '',
      description: '',
      status: 'PENDING',
      branchId: null
    });
    this.employeeIds.clear();
    this.isEditing = false;
    this.showForm = false;
    this.errorMessage = '';
    this.successMessage = '';
  }

  // Toggle form visibility
  toggleForm(): void {
    this.showForm = !this.showForm;
    if (!this.showForm) {
      this.resetForm();
    }
  }

  // Save work (create or update)
  saveWork(): void {
    if (this.workForm.invalid) {
      this.workForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';

    const workData = {
      title: this.workForm.value.title,
      description: this.workForm.value.description,
      status: this.workForm.value.status,
      branchId: this.workForm.value.branchId || null,
      employeeIds: this.workForm.value.employeeIds
    };

    if (this.isEditing) {
      this.updateWork(workData);
    } else {
      this.createWork(workData);
    }
  }

  // Create new work
  createWork(workData: any): void {
    this.workService.createWork(workData).subscribe({
      next: () => {
        this.successMessage = 'Work created successfully!';
        this.loadWorks();
        this.resetForm();
        this.loading = false;
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: (error) => {
        this.errorMessage = 'Error creating work: ' + (error.error?.message || 'Unknown error');
        this.loading = false;
      }
    });
  }

  // Update existing work
  updateWork(workData: any): void {
    const workId = this.workForm.value.id;
    this.workService.updateWork(workId, workData).subscribe({
      next: () => {
        this.successMessage = 'Work updated successfully!';
        this.loadWorks();
        this.resetForm();
        this.loading = false;
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: (error) => {
        this.errorMessage = 'Error updating work: ' + (error.error?.message || 'Unknown error');
        this.loading = false;
      }
    });
  }

  // Edit work
  editWork(work: Work): void {
    this.isEditing = true;
    this.showForm = true;
    
    // Extract employee IDs from assignments
    const employeeIds = work.WorkAssignments ? work.WorkAssignments.map(a => a.employeeId) : [];
    
    this.workForm.patchValue({
      id: work.id,
      title: work.title,
      description: work.description,
      status: work.status,
      branchId: work.branchId
    });

    // Clear and set employee IDs
    this.employeeIds.clear();
    employeeIds.forEach(empId => this.employeeIds.push(this.fb.control(empId)));
  }

  // Delete work
  deleteWork(workId: number): void {
    if (confirm('Are you sure you want to delete this work? This action cannot be undone.')) {
      this.loading = true;
      this.errorMessage = '';
      this.successMessage = '';

      this.workService.deleteWork(workId).subscribe({
        next: () => {
          this.successMessage = 'Work deleted successfully!';
          this.loadWorks();
          this.loading = false;
          setTimeout(() => this.successMessage = '', 3000);
        },
        error: (error) => {
          this.errorMessage = 'Error deleting work: ' + (error.error?.message || 'Unknown error');
          this.loading = false;
        }
      });
    }
  }

  // Update assignment status
  updateAssignmentStatus(assignmentId: number, status: string): void {
    const notes = prompt('Add notes (optional):') || '';
    const statusData: any = {
      status,
      notes: notes || undefined
    };
    
    if (status === 'COMPLETED') {
      statusData.completionDate = new Date().toISOString().split('T')[0];
    }

    this.workService.updateAssignmentStatus(assignmentId, statusData).subscribe({
      next: () => {
        this.successMessage = 'Assignment status updated successfully!';
        this.loadWorks();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: (error) => {
        this.errorMessage = 'Error updating assignment status: ' + (error.error?.message || 'Unknown error');
      }
    });
  }

  // Filter methods
  onFilterChange(filters: any): void {
    this.currentFilters = filters; // Store current filters
    this.applyFilters(filters);
  }

  onFilterReset(): void {
    this.currentFilters = {}; // Clear stored filters
    this.filteredWorks = this.allWorks;
  }

  applyFilters(filters: any): void {
    if (!filters || Object.keys(filters).length === 0) {
      this.filteredWorks = this.allWorks;
      return;
    }

    this.filteredWorks = this.allWorks.filter(work => {
      let matches = true;

      // Title filter - case insensitive search
      if (filters.title && filters.title.trim()) {
        const searchTerm = filters.title.toLowerCase().trim();
        matches = matches && !!(work.title && work.title.toLowerCase().includes(searchTerm));
      }

      // Status filter - exact match
      if (filters.status && filters.status.trim()) {
        matches = matches && work.status === filters.status;
      }

      // Branch filter - numeric comparison
      if (filters.branchId) {
        const branchId = parseInt(filters.branchId);
        matches = matches && work.branchId === branchId;
      }

      // Start date filter - handle date comparison properly
      if (filters.startDate) {
        const workDate = work.work_date ? new Date(work.work_date) : null;
        const startDate = new Date(filters.startDate);
        matches = matches && !!(workDate && workDate >= startDate);
      }

      // End date filter - handle date comparison properly
      if (filters.endDate) {
        const workDate = work.work_date ? new Date(work.work_date) : null;
        const endDate = new Date(filters.endDate);
        matches = matches && !!(workDate && workDate <= endDate);
      }

      // Employee filter - check if work has assigned employee
      if (filters.employeeId) {
        const employeeId = parseInt(filters.employeeId);
        matches = matches && !!(work.WorkAssignments && work.WorkAssignments.length > 0 && 
          work.WorkAssignments.some((assignment: WorkAssignment) => assignment.employeeId === employeeId));
      }

      return matches;
    });
  }

  get works(): Work[] {
    return this.filteredWorks;
  }

  // Helper methods for UI
  getStatusColor(status: string): string {
    switch (status) {
      case 'PENDING':
        return '#ffc107';
      case 'IN_PROGRESS':
        return '#17a2b8';
      case 'COMPLETED':
        return '#28a745';
      default:
        return '#6c757d';
    }
  }

  getPriorityColor(priority: string): string {
    switch (priority) {
      case 'LOW':
        return '#28a745';
      case 'MEDIUM':
        return '#ffc107';
      case 'HIGH':
        return '#fd7e14';
      case 'URGENT':
        return '#dc3545';
      default:
        return '#6c757d';
    }
  }

  showWorkDetails(work: Work): void {
    this.selectedWork = work;
  }

  closeWorkDetails(): void {
    this.selectedWork = null;
  }

  downloadWorkExcel(): void {
    this.loading = true;
    this.errorMessage = '';
    
    try {
      // Use current filters for the Excel download
      const filters = this.currentFilters;
      
      this.workService.downloadExcel(filters).subscribe({
        next: (blob: Blob) => {
          // Create filename with date range
          let filenameDate = 'All';
          if (filters?.startDate && filters?.endDate) {
            filenameDate = `${filters.startDate}_to_${filters.endDate}`;
          } else if (filters?.startDate) {
            filenameDate = `From_${filters.startDate}`;
          } else if (filters?.endDate) {
            filenameDate = `Until_${filters.endDate}`;
          }
          
          const filename = `Works_Report_${filenameDate}_${new Date().toISOString().split('T')[0]}.xlsx`;
          
          // Create download link
          const url = window.URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = filename;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          window.URL.revokeObjectURL(url);
          
          this.successMessage = `Excel downloaded successfully!`;
          this.loading = false;
          setTimeout(() => this.successMessage = '', 3000);
        },
        error: (error) => {
          console.error('Error downloading Excel:', error);
          this.errorMessage = 'Error downloading Excel file: ' + (error.message || 'Unknown error');
          this.loading = false;
        }
      });
    } catch (error: unknown) {
      console.error('Error in downloadWorkExcel:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      this.errorMessage = 'Error downloading Excel: ' + errorMessage;
      this.loading = false;
    }
  }
}

import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { InventoryAssignmentService, InventoryAssignment } from '../../../services/inventory-assignment.service';
import { EmployeeService } from '../../../services/employee.service';
import { StockService } from '../../../services/stock.service';
import { FilterField } from '../../shared/filter/filter.component';

@Component({
  selector: 'app-inventory-assignment-tab',
  templateUrl: './inventory-assignment-tab.component.html',
  styleUrls: ['./inventory-assignment-tab.component.css']
})
export class InventoryAssignmentTabComponent implements OnInit {
  filteredAssignments: InventoryAssignment[] = [];
  allAssignments: InventoryAssignment[] = [];
  employees: any[] = [];
  stocks: any[] = [];
  assignmentForm: FormGroup;
  returnForm: FormGroup;
  isEditing = false;
  loading = false;
  errorMessage = '';
  successMessage = '';
  showForm = false;
  showReturnForm = false;
  selectedAssignment: InventoryAssignment | null = null;
  activeFilters: any = {};

  filterFields: FilterField[] = [
    {
      name: 'employeeId',
      label: 'Employee',
      type: 'select',
      options: []
    },
    {
      name: 'stockId',
      label: 'Stock',
      type: 'select',
      options: []
    },
    {
      name: 'status',
      label: 'Status',
      type: 'select',
      options: [
        { value: '', label: 'All Status' },
        { value: 'assigned', label: 'Assigned' },
        { value: 'returned', label: 'Returned' },
        { value: 'partially_returned', label: 'Partially Returned' }
      ]
    },
    {
      name: 'assignmentDate',
      label: 'Assignment Date',
      type: 'date'
    }
  ];

  constructor(
    private assignmentService: InventoryAssignmentService,
    private employeeService: EmployeeService,
    private stockService: StockService,
    private fb: FormBuilder
  ) {
    this.assignmentForm = this.fb.group({
      assignmentId: [null],
      employeeId: [null, [Validators.required]],
      stockId: [null, [Validators.required]],
      assignedQuantity: [0, [Validators.required, Validators.min(1)]],
      assignmentDate: [new Date().toISOString().split('T')[0]],
      remarks: ['']
    });

    this.returnForm = this.fb.group({
      returnedQuantity: [0, [Validators.required, Validators.min(1)]],
      returnDate: [new Date().toISOString().split('T')[0]],
      remarks: ['']
    });
  }

  ngOnInit(): void {
    this.loadAssignments();
    this.loadEmployees();
    this.loadStocks();
  }

  loadAssignments(): void {
    this.loading = true;
    this.assignmentService.getAllAssignments().subscribe({
      next: (data) => {
        this.allAssignments = data;
        this.applyFilters();
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = 'Error loading assignments: ' + (error.error?.message || 'Unknown error');
        this.loading = false;
      }
    });
  }

  loadEmployees(): void {
    this.employeeService.getAllEmployees().subscribe({
      next: (data) => {
        this.employees = data;
        this.filterFields.find(f => f.name === 'employeeId')!.options = [
          { value: '', label: 'All Employees' },
          ...data.map(employee => ({ value: employee.employeeId, label: employee.EmpName || '' }))
        ];
      },
      error: (error) => {
        console.error('Error loading employees:', error);
      }
    });
  }

  loadStocks(): void {
    this.stockService.getAllStocks().subscribe({
      next: (data) => {
        this.stocks = data;
        this.filterFields.find(f => f.name === 'stockId')!.options = [
          { value: '', label: 'All Stocks' },
          ...data.map(stock => ({ value: stock.StockId, label: stock.StockName || '' }))
        ];
      },
      error: (error) => {
        console.error('Error loading stocks:', error);
      }
    });
  }

  toggleForm(): void {
    this.showForm = !this.showForm;
    if (!this.showForm) {
      this.resetForm();
    }
  }

  openReturnForm(assignment: InventoryAssignment): void {
    this.selectedAssignment = assignment;
    this.showReturnForm = true;
    const maxReturn = (assignment.assignedQuantity || 0) - (assignment.returnedQuantity || 0);
    this.returnForm.patchValue({
      returnedQuantity: maxReturn,
      returnDate: new Date().toISOString().split('T')[0],
      remarks: ''
    });
  }

  closeReturnForm(): void {
    this.showReturnForm = false;
    this.selectedAssignment = null;
    this.returnForm.reset();
  }

  editAssignment(assignment: InventoryAssignment): void {
    this.isEditing = true;
    this.showForm = true;
    const assignDate = assignment.assignmentDate ? new Date(assignment.assignmentDate).toISOString().split('T')[0] : '';
    this.assignmentForm.patchValue({
      assignmentId: assignment.assignmentId,
      employeeId: assignment.employeeId,
      stockId: assignment.stockId,
      assignedQuantity: assignment.assignedQuantity || 0,
      assignmentDate: assignDate,
      remarks: assignment.remarks || ''
    });
  }

  saveAssignment(): void {
    if (this.assignmentForm.valid) {
      this.loading = true;
      this.errorMessage = '';
      this.successMessage = '';

      const assignmentData = this.assignmentForm.value;
      
      this.assignmentService.saveAssignment(assignmentData).subscribe({
        next: () => {
          this.successMessage = this.isEditing ? 'Assignment updated successfully!' : 'Assignment created successfully!';
          this.loadAssignments();
          this.resetForm();
          this.loading = false;
          setTimeout(() => this.successMessage = '', 3000);
        },
        error: (error) => {
          this.errorMessage = 'Error saving assignment: ' + (error.error?.message || 'Unknown error');
          this.loading = false;
        }
      });
    } else {
      this.errorMessage = 'Please fill in all required fields correctly';
      this.markFormGroupTouched(this.assignmentForm);
    }
  }

  returnInventory(): void {
    if (this.returnForm.valid && this.selectedAssignment) {
      this.loading = true;
      this.errorMessage = '';
      this.successMessage = '';

      const returnData = this.returnForm.value;
      
      this.assignmentService.returnInventory(this.selectedAssignment.assignmentId!, returnData).subscribe({
        next: () => {
          this.successMessage = 'Inventory returned successfully!';
          this.loadAssignments();
          this.closeReturnForm();
          this.loading = false;
          setTimeout(() => this.successMessage = '', 3000);
        },
        error: (error) => {
          this.errorMessage = 'Error returning inventory: ' + (error.error?.message || 'Unknown error');
          this.loading = false;
        }
      });
    }
  }

  resetForm(): void {
    this.assignmentForm.reset({
      assignedQuantity: 0,
      assignmentDate: new Date().toISOString().split('T')[0]
    });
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

  isFieldInvalid(fieldName: string, form: FormGroup = this.assignmentForm): boolean {
    const field = form.get(fieldName);
    return !!(field && field.invalid && field.touched);
  }

  getStatusBadgeClass(status: string | undefined): string {
    switch (status?.toLowerCase()) {
      case 'assigned':
        return 'badge-assigned';
      case 'returned':
        return 'badge-returned';
      case 'partially_returned':
        return 'badge-partial';
      default:
        return 'badge-default';
    }
  }

  getMaxReturnable(assignment: InventoryAssignment): number {
    return (assignment.assignedQuantity || 0) - (assignment.returnedQuantity || 0);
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
    let filtered = [...this.allAssignments];

    if (this.activeFilters.employeeId) {
      filtered = filtered.filter(assignment => 
        assignment.employeeId === this.activeFilters.employeeId
      );
    }

    if (this.activeFilters.stockId) {
      filtered = filtered.filter(assignment => 
        assignment.stockId === this.activeFilters.stockId
      );
    }

    if (this.activeFilters.status) {
      filtered = filtered.filter(assignment => 
        assignment.status === this.activeFilters.status
      );
    }

    if (this.activeFilters.assignmentDate) {
      filtered = filtered.filter(assignment => {
        const assignmentDate = assignment.assignmentDate ? new Date(assignment.assignmentDate).toISOString().split('T')[0] : '';
        return assignmentDate === this.activeFilters.assignmentDate;
      });
    }

    this.filteredAssignments = filtered;
  }

  get assignments(): InventoryAssignment[] {
    return this.filteredAssignments;
  }

  deleteAssignment(assignmentId: number): void {
    if (confirm('Are you sure you want to delete this inventory assignment? This action cannot be undone.')) {
      this.loading = true;
      this.errorMessage = '';
      this.successMessage = '';

      this.assignmentService.deleteAssignment(assignmentId).subscribe({
        next: () => {
          this.successMessage = 'Assignment deleted successfully!';
          this.loadAssignments();
          this.loading = false;
          setTimeout(() => this.successMessage = '', 3000);
        },
        error: (error) => {
          this.errorMessage = 'Error deleting assignment: ' + (error.error?.message || 'Unknown error');
          this.loading = false;
        }
      });
    }
  }
}


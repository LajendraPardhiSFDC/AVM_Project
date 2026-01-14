import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { BranchService, Branch } from '../../../services/branch.service';
import { FilterField } from '../../shared/filter/filter.component';

@Component({
  selector: 'app-branch-tab',
  templateUrl: './branch-tab.component.html',
  styleUrls: ['./branch-tab.component.css']
})
export class BranchTabComponent implements OnInit {
  filteredBranches: Branch[] = [];
  allBranches: Branch[] = [];
  branchForm: FormGroup;
  isEditing = false;
  loading = false;
  errorMessage = '';
  successMessage = '';
  showForm = false;
  activeFilters: any = {};

  filterFields: FilterField[] = [
    {
      name: 'branchName',
      label: 'Branch Name',
      type: 'text',
      placeholder: 'Search by branch name'
    },
    {
      name: 'address',
      label: 'Address',
      type: 'text',
      placeholder: 'Search by address'
    }
  ];

  constructor(
    private branchService: BranchService,
    private fb: FormBuilder
  ) {
    this.branchForm = this.fb.group({
      branchId: [null],
      BraName: ['', [Validators.required]],
      BraAddress: ['']
    });
  }

  ngOnInit(): void {
    this.loadBranches();
  }

  loadBranches(): void {
    this.loading = true;
    this.branchService.getAllBranches().subscribe({
      next: (data) => {
        this.allBranches = data;
        this.applyFilters();
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = 'Error loading branches: ' + (error.error?.message || 'Unknown error');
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

  editBranch(branch: Branch): void {
    this.isEditing = true;
    this.showForm = true;
    this.branchForm.patchValue({
      branchId: branch.branchId,
      BraName: branch.BraName || '',
      BraAddress: branch.BraAddress || ''
    });
  }

  saveBranch(): void {
    if (this.branchForm.valid) {
      this.loading = true;
      this.errorMessage = '';
      this.successMessage = '';

      const branchData = this.branchForm.value;
      
      if (branchData.branchId) {
        this.branchService.updateBranch(branchData.branchId, branchData).subscribe({
          next: () => {
            this.successMessage = 'Branch updated successfully!';
            this.loadBranches();
            this.resetForm();
            this.loading = false;
            setTimeout(() => this.successMessage = '', 3000);
          },
          error: (error) => {
            this.errorMessage = 'Error updating branch: ' + (error.error?.message || 'Unknown error');
            this.loading = false;
          }
        });
      } else {
        this.branchService.saveBranch(branchData).subscribe({
          next: () => {
            this.successMessage = 'Branch created successfully!';
            this.loadBranches();
            this.resetForm();
            this.loading = false;
            setTimeout(() => this.successMessage = '', 3000);
          },
          error: (error) => {
            this.errorMessage = 'Error creating branch: ' + (error.error?.message || 'Unknown error');
            this.loading = false;
          }
        });
      }
    } else {
      this.errorMessage = 'Please fill in all required fields';
      this.markFormGroupTouched(this.branchForm);
    }
  }

  resetForm(): void {
    this.branchForm.reset();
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
    const field = this.branchForm.get(fieldName);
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
    let filtered = [...this.allBranches];

    if (this.activeFilters.branchName) {
      filtered = filtered.filter(branch => 
        branch.BraName?.toLowerCase().includes(this.activeFilters.branchName.toLowerCase())
      );
    }

    if (this.activeFilters.address) {
      filtered = filtered.filter(branch => 
        branch.BraAddress?.toLowerCase().includes(this.activeFilters.address.toLowerCase())
      );
    }

    this.filteredBranches = filtered;
  }

  get branches(): Branch[] {
    return this.filteredBranches;
  }

  deleteBranch(branchId: number): void {
    if (confirm('Are you sure you want to delete this branch? This action cannot be undone.')) {
      this.loading = true;
      this.errorMessage = '';
      this.successMessage = '';

      this.branchService.deleteBranch(branchId).subscribe({
        next: () => {
          this.successMessage = 'Branch deleted successfully!';
          this.loadBranches();
          this.loading = false;
          setTimeout(() => this.successMessage = '', 3000);
        },
        error: (error) => {
          this.errorMessage = 'Error deleting branch: ' + (error.error?.message || 'Unknown error');
          this.loading = false;
        }
      });
    }
  }
}




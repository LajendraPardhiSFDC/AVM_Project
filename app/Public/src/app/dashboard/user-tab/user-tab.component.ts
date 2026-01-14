import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { UserService } from '../../../services/user.service';
import { EmployeeService } from '../../../services/employee.service';
import { User } from '../../../models/user.model';
import { FilterField } from '../../shared/filter/filter.component';

@Component({
  selector: 'app-user-tab',
  templateUrl: './user-tab.component.html',
  styleUrls: ['./user-tab.component.css']
})
export class UserTabComponent implements OnInit {
  filteredUsers: User[] = [];
  allUsers: User[] = [];
  employees: any[] = [];
  userForm: FormGroup;
  isEditing = false;
  loading = false;
  errorMessage = '';
  successMessage = '';
  showForm = false;
  activeFilters: any = {};

  filterFields: FilterField[] = [
    {
      name: 'userName',
      label: 'User Name',
      type: 'text',
      placeholder: 'Search by user name'
    },
    {
      name: 'userUsername',
      label: 'Username',
      type: 'text',
      placeholder: 'Search by username'
    },
    {
      name: 'userEmail',
      label: 'Email',
      type: 'text',
      placeholder: 'Search by email'
    },
    {
      name: 'userCity',
      label: 'City',
      type: 'text',
      placeholder: 'Search by city'
    },
    {
      name: 'userState',
      label: 'State',
      type: 'text',
      placeholder: 'Search by state'
    },
    {
      name: 'employeeId',
      label: 'Employee',
      type: 'select',
      options: []
    },
    {
      name: 'userMobile',
      label: 'Mobile',
      type: 'text',
      placeholder: 'Search by mobile number'
    }
  ];

  constructor(
    private userService: UserService,
    private employeeService: EmployeeService,
    private fb: FormBuilder
  ) {
    this.userForm = this.fb.group({
      userId: [null],
      stateName: [''],
      userName: [''],
      userAddress: [''],
      userCity: [''],
      userState: [''],
      userUserpassword: ['', [Validators.required]],
      userUsername: ['', [Validators.required]],
      user_jwt: [''],
      userMobile: [null],
      userEmail: ['', [Validators.email]],
      employeeId: [null, [Validators.required]]
    });
  }

  ngOnInit(): void {
    this.loadUsers();
    this.loadEmployees();
  }

  loadUsers(): void {
    this.loading = true;
    this.errorMessage = '';
    this.userService.getAllUsers().subscribe({
      next: (data) => {
        this.allUsers = data;
        this.applyFilters();
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = 'Error loading users: ' + (error.message || 'Unknown error');
        this.loading = false;
        console.error('Error loading users:', error);
      }
    });
  }
    loadEmployees(): void {
    this.loading = true;
    this.employeeService.getAllEmployees().subscribe({
      next: (data) => {
        this.employees = data;
        this.filterFields.find(f => f.name === 'employeeId')!.options = [
          { value: '', label: 'All Employees' },
          ...data.map(employee => ({ value: employee.employeeId, label: employee.EmpName || '' }))
        ];
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = 'Error loading employees: ' + (error.message || 'Unknown error');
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

  editUser(user: User): void {
    this.isEditing = true;
    this.showForm = true;
    this.userForm.patchValue({
      userId: user.userId,
      stateName: user.stateName || '',
      userName: user.userName || '',
      userAddress: user.userAddress || '',
      userCity: user.userCity || '',
      userState: user.userState || '',
      userUserpassword: user.userUserpassword || '',
      userUsername: user.userUsername || '',
      user_jwt: user.user_jwt || '',
      userMobile: user.userMobile || null,
      userEmail: user.userEmail || '',
      employeeId: user.employeeId || null
    });
  }

  saveUser(): void {
    if (this.userForm.valid) {
      this.loading = true;
      this.errorMessage = '';
      this.successMessage = '';

      const userData = this.userForm.value;
      
      this.userService.saveUser(userData).subscribe({
        next: (data) => {
          this.successMessage = this.isEditing ? 'User updated successfully!' : 'User created successfully!';
          this.loadUsers();
          this.resetForm();
          this.loading = false;
          setTimeout(() => {
            this.successMessage = '';
          }, 3000);
        },
        error: (error) => {
          this.errorMessage = 'Error saving user: ' + (error.message || 'Unknown error');
          this.loading = false;
          console.error('Error saving user:', error);
        }
      });
    } else {
      this.errorMessage = 'Please fill in all required fields';
      this.markFormGroupTouched(this.userForm);
    }
  }

  resetForm(): void {
    this.userForm.reset();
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

  getFieldError(fieldName: string): string {
    const field = this.userForm.get(fieldName);
    if (field?.hasError('required')) {
      return `${fieldName} is required`;
    }
    if (field?.hasError('email')) {
      return 'Invalid email format';
    }
    return '';
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.userForm.get(fieldName);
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
    let filtered = [...this.allUsers];

    if (this.activeFilters.userName) {
      filtered = filtered.filter(user => 
        user.userName?.toLowerCase().includes(this.activeFilters.userName.toLowerCase())
      );
    }

    if (this.activeFilters.userUsername) {
      filtered = filtered.filter(user => 
        user.userUsername?.toLowerCase().includes(this.activeFilters.userUsername.toLowerCase())
      );
    }

    if (this.activeFilters.userEmail) {
      filtered = filtered.filter(user => 
        user.userEmail?.toLowerCase().includes(this.activeFilters.userEmail.toLowerCase())
      );
    }

    if (this.activeFilters.userCity) {
      filtered = filtered.filter(user => 
        user.userCity?.toLowerCase().includes(this.activeFilters.userCity.toLowerCase())
      );
    }

    if (this.activeFilters.userState) {
      filtered = filtered.filter(user => 
        user.userState?.toLowerCase().includes(this.activeFilters.userState.toLowerCase())
      );
    }

    if (this.activeFilters.employeeId) {
      filtered = filtered.filter(user => 
        user.employeeId === this.activeFilters.employeeId
      );
    }

    if (this.activeFilters.userMobile) {
      filtered = filtered.filter(user => 
        user.userMobile?.toString().includes(this.activeFilters.userMobile)
      );
    }

    this.filteredUsers = filtered;
  }

  get users(): User[] {
    return this.filteredUsers;
  }

  deleteUser(userId: number): void {
    if (confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      this.loading = true;
      this.errorMessage = '';
      this.successMessage = '';

      this.userService.deleteUser(userId).subscribe({
        next: () => {
          this.successMessage = 'User deleted successfully!';
          this.loadUsers();
          this.loading = false;
          setTimeout(() => this.successMessage = '', 3000);
        },
        error: (error) => {
          this.errorMessage = 'Error deleting user: ' + (error.error?.message || 'Unknown error');
          this.loading = false;
        }
      });
    }
  }
}


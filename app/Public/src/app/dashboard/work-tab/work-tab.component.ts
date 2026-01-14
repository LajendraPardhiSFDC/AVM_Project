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

      if (filters.title) {
        matches = matches && work.title.toLowerCase().includes(filters.title.toLowerCase());
      }

      if (filters.status) {
        matches = matches && work.status === filters.status;
      }

      if (filters.branchId) {
        matches = matches && work.branchId === filters.branchId;
      }

      if (filters.startDate) {
        matches = matches && work.work_date != null && work.work_date >= filters.startDate;
      }

      if (filters.endDate) {
        matches = matches && work.work_date != null && work.work_date <= filters.endDate;
      }

      if (filters.employeeId) {
        matches = matches && Boolean(work.WorkAssignments) && 
          work.WorkAssignments!.some((assignment: WorkAssignment) => assignment.employeeId === filters.employeeId);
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

  downloadWorkPDF(): void {
    this.loading = true;
    this.errorMessage = '';
    
    try {
      // Use filtered works instead of all works
      const worksToExport = this.filteredWorks;
      
      // Check if works are filtered by date
      const hasDateFilter = this.currentFilters?.startDate || this.currentFilters?.endDate;
      
      if (hasDateFilter && worksToExport.length > 0) {
        // Group filtered works by date
        const groupedWorks = this.groupWorksByDate(worksToExport);
        
        // Create PDF content for each date
        const pdfContent = this.generateDateWisePDFContent(groupedWorks);
        
        // Create blob and download
        const blob = new Blob([pdfContent], { type: 'application/pdf' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        
        // Use the filtered date range in filename
        let filenameDate = 'Filtered';
        if (this.currentFilters?.startDate && this.currentFilters?.endDate) {
          filenameDate = `${this.currentFilters.startDate}_to_${this.currentFilters.endDate}`;
        } else if (this.currentFilters?.startDate) {
          filenameDate = `From_${this.currentFilters.startDate}`;
        } else if (this.currentFilters?.endDate) {
          filenameDate = `Until_${this.currentFilters.endDate}`;
        } else if (groupedWorks && Object.keys(groupedWorks).length === 1) {
          filenameDate = Object.keys(groupedWorks)[0];
        }
        
        link.download = `Works_Report_${filenameDate}_${new Date().toISOString().split('T')[0]}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
        
        this.successMessage = `PDF downloaded for ${worksToExport.length} filtered works!`;
        this.loading = false;
        setTimeout(() => this.successMessage = '', 3000);
      } else {
        // No date filter - show all works
        const groupedWorks = this.groupWorksByDate(worksToExport);
        const pdfContent = this.generateDateWisePDFContent(groupedWorks);
        
        const blob = new Blob([pdfContent], { type: 'application/pdf' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `Works_Report_All_Dates_${new Date().toISOString().split('T')[0]}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
        
        this.successMessage = `PDF downloaded for all ${worksToExport.length} works!`;
        this.loading = false;
        setTimeout(() => this.successMessage = '', 3000);
      }
    } catch (error: unknown) {
      console.error('Error generating PDF:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      this.errorMessage = 'Error generating PDF: ' + errorMessage;
      this.loading = false;
    }
  }

  private groupWorksByDate(works: any[]): { [date: string]: any[] } {
    return works.reduce((groups: { [date: string]: any[] }, work) => {
      const workDate = work.work_date || 'Not Assigned';
      if (!groups[workDate]) {
        groups[workDate] = [];
      }
      groups[workDate].push(work);
      return groups;
    }, {});
  }

  private generateDateWisePDFContent(groupedWorks: { [date: string]: any[] }): string {
    const currentDate = new Date().toLocaleDateString();
    const dates = Object.keys(groupedWorks).sort();
    
    // PDF content generation
    let pdfContent = `
%PDF-1.4
1 0 obj
<<
/Type /Catalog
/Pages 2 0 R
>>
endobj

2 0 obj
<<
/Type /Pages
/Kids [3 0 R]
/Count ${dates.length}
>>
endobj`;

    // Generate page for each date
    let yOffset = 0;
    dates.forEach((date, dateIndex) => {
      const worksOnDate = groupedWorks[date];
      const pageNumber = dateIndex + 1;
      
      pdfContent += `
${3 + yOffset} 0 obj
<<
/Type /Page
/Parent 2 0 R
/MediaBox [0 0 612 792]
/Contents ${4 + yOffset} 0 R
/Resources <<
/Font <<
/F1 ${5 + yOffset} 0 R
/F2 ${6 + yOffset} 0 R
>>
>>
endobj

${4 + yOffset} 0 obj
<<
/Length ${this.generateDateWiseStream(worksOnDate, date).length}
>>
stream
${this.generateDateWiseStream(worksOnDate, date)}
endstream
endobj

${5 + yOffset} 0 obj
<<
/Type /Font
/Subtype /Type1
/BaseFont /Helvetica-Bold
>>
endobj

${6 + yOffset} 0 obj
<<
/Type /Font
/Subtype /Type1
/BaseFont /Helvetica
>>
endobj`;
      
      yOffset += 4; // Increment for next page objects
    });
    
    // Generate cross-reference table and trailer
    const totalObjects = 2 + (dates.length * 5);
    pdfContent += `
xref
0 ${totalObjects + 1}
`;
    
    // Add xref entries
    let xrefOffset = 450;
    for (let i = 0; i < totalObjects; i++) {
      if (i === 0) {
        pdfContent += `0000000000 65535 f \n`;
      } else {
        pdfContent += `${String(i).padStart(10, '0')} ${xrefOffset.toString().padEnd(10, '0')} 00000 n \n`;
      }
      xrefOffset += 100; // Approximate offset for next object
    }
    
    pdfContent += `trailer
<<
/Size ${totalObjects}
/Root 1 0 R
>>
startxref
450
%%EOF`;
    
    return pdfContent;
  }

  private generateDateWiseStream(works: any[], date: string): string {
    let stream = 'BT /F1 16 Tf 72 720 Td (Works for ' + date + ') Tj ET\n';
    stream += 'BT /F2 12 Tf 72 700 Td (Total: ' + works.length + ' works) Tj ET\n\n';
    
    // Add line separator
    stream += 'BT /F2 8 Tf 50 680 Td (' + '='.repeat(80) + ') Tj ET\n';
    
    let yPosition = 650;
    
    works.forEach((work, index) => {
      if (yPosition < 100) {
        // Add new page content indicator (simplified)
        stream += 'BT /F1 10 Tf 50 ' + yPosition + ' Td (Continued...) Tj ET\n';
        yPosition = 720;
      }
      
      // Work ID
      stream += 'BT /F2 9 Tf 50 ' + yPosition + ' Td (' + (work.id || 'N/A') + ') Tj ET\n';
      
      // Branch Name
      const branchName = this.escapePDFString(work.Branch?.BraName || 'Not Assigned');
      stream += 'BT /F2 9 Tf 120 ' + yPosition + ' Td (' + branchName + ') Tj ET\n';
      
      // Work Description (full, no truncation)
      const description = work.description && work.description.trim() 
        ? this.escapePDFString(work.description.trim())
        : 'No Description';
      stream += 'BT /F2 9 Tf 280 ' + yPosition + ' Td (' + description + ') Tj ET\n';
      
      // Work Date
      const workDate = work.work_date ? new Date(work.work_date).toLocaleDateString() : 'Not Set';
      stream += 'BT /F2 9 Tf 450 ' + yPosition + ' Td (' + workDate + ') Tj ET\n';
      
      // Assigned Employees (full list, no truncation)
      let assignedEmployees = 'Not Assigned';
      if (work.WorkAssignments && work.WorkAssignments.length > 0) {
        const employeeNames = work.WorkAssignments
          .map((a: any) => a.Employee?.EmpName)
          .filter(Boolean);
        
        if (employeeNames.length > 0) {
          assignedEmployees = employeeNames.join(', ');
        }
      }
      
      const displayEmployees = this.escapePDFString(assignedEmployees);
      stream += 'BT /F2 9 Tf 50 ' + yPosition + ' Td (' + displayEmployees + ') Tj ET\n';
      
      yPosition -= 25; // Spacing between works
    });
    
    // Add summary for this date
    yPosition -= 20;
    stream += 'BT /F1 10 Tf 50 ' + yPosition + ' Td (Summary for ' + date + ') Tj ET\n';
    yPosition -= 20;
    
    const statusCounts = this.getStatusCounts(works);
    stream += 'BT /F2 10 Tf 70 ' + yPosition + ' Td (• Pending: ' + statusCounts.pending + ', In Progress: ' + statusCounts.inProgress + ', Completed: ' + statusCounts.completed + ') Tj ET\n';
    
    return stream;
  }

  private escapePDFString(text: string): string {
    return text.replace(/[\\()]/g, '\\$&').replace(/\n/g, '\\n');
  }

  private getStatusCounts(works: any[]): { pending: number; inProgress: number; completed: number } {
    return {
      pending: works.filter(w => w.status === 'PENDING').length,
      inProgress: works.filter(w => w.status === 'IN_PROGRESS').length,
      completed: works.filter(w => w.status === 'COMPLETED').length
    };
  }
}

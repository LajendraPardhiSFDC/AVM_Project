import { Component, OnInit } from '@angular/core';
import { WorkService, Work } from '../../../services/work.service';
import { InventoryAssignmentService, InventoryAssignment } from '../../../services/inventory-assignment.service';
import jsPDF from 'jspdf';

@Component({
  selector: 'app-home-tab',
  templateUrl: './home-tab.component.html',
  styleUrls: ['./home-tab.component.css']
})
export class HomeTabComponent implements OnInit {
  todayWorks: any[] = [];
  todayStockAssignments: any[] = [];
  loading: boolean = false;
  errorMessage: string = '';
  currentDate: string = '';

  constructor(
    private workService: WorkService,
    private inventoryAssignmentService: InventoryAssignmentService
  ) {}

  ngOnInit(): void {
    this.currentDate = new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    
    this.loadTodayData();
  }

  loadTodayData(): void {
    this.loading = true;
    this.errorMessage = '';
    
    const today = new Date().toISOString().split('T')[0];
    
    // Load today's works
    this.workService.getAllWorks().subscribe({
      next: (response: any) => {
        let data = response;
        if (response && typeof response === 'object' && response.data) {
          data = response.data;
        }
        
        this.todayWorks = data.filter((work: Work) => 
          work.work_date === today
        );
      },
      error: (error: any) => {
        console.error('Error loading today\'s works:', error);
        this.errorMessage = 'Error loading today\'s works: ' + (error.error?.message || error.message || 'Unknown error');
        setTimeout(() => this.errorMessage = '', 5000);
      }
    });

    // Load today's stock assignments
    this.inventoryAssignmentService.getAllAssignments().subscribe({
      next: (response: any) => {
        let data = response;
        if (response && typeof response === 'object' && response.data) {
          data = response.data;
        }
        
        this.todayStockAssignments = data.filter((assignment: InventoryAssignment) => {
          const assignmentDate = assignment.assignmentDate;
          // Handle different date formats from Sequelize
          const formattedAssignmentDate = assignmentDate ? 
            (typeof assignmentDate === 'string' ? assignmentDate.split('T')[0] : 
            new Date(assignmentDate).toISOString().split('T')[0]) : null;
          
          return formattedAssignmentDate === today;
        });
      },
      error: (error: any) => {
        console.error('Error loading today\'s stock assignments:', error);
        this.errorMessage = 'Error loading today\'s stock assignments: ' + (error.error?.message || error.message || 'Unknown error');
        setTimeout(() => this.errorMessage = '', 5000);
      },
      complete: () => {
        this.loading = false;
      }
    });
  }

  getWorkStatusColor(status: string): string {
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

  getStockStatusColor(status: string): string {
    switch (status) {
      case 'ASSIGNED':
        return '#ffc107';
      case 'IN_PROGRESS':
        return '#17a2b8';
      case 'COMPLETED':
        return '#28a745';
      default:
        return '#6c757d';
    }
  }

  getWorkPriorityColor(priority: string): string {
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

  // Work status count methods
  getPendingWorksCount(): number {
    return this.todayWorks.filter(w => w.status === 'PENDING').length;
  }

  getInProgressWorksCount(): number {
    return this.todayWorks.filter(w => w.status === 'IN_PROGRESS').length;
  }

  getCompletedWorksCount(): number {
    return this.todayWorks.filter(w => w.status === 'COMPLETED').length;
  }

  // Stock assignment status count methods
  getAssignedAssignmentsCount(): number {
    return this.todayStockAssignments.filter((a: any) => a.status === 'ASSIGNED').length;
  }

  getInProgressAssignmentsCount(): number {
    return this.todayStockAssignments.filter((a: any) => a.status === 'IN_PROGRESS').length;
  }

  getCompletedAssignmentsCount(): number {
    return this.todayStockAssignments.filter((a: any) => a.status === 'COMPLETED').length;
  }

  // Stock items status count methods
  getAssignedStockItemsCount(): number {
    return this.todayStockAssignments.filter((a: any) => a.status === 'ASSIGNED').length;
  }

  getInProgressStockItemsCount(): number {
    return this.todayStockAssignments.filter((a: any) => a.status === 'IN_PROGRESS').length;
  }

  getCompletedStockItemsCount(): number {
    return this.todayStockAssignments.filter((a: any) => a.status === 'COMPLETED').length;
  }

  // Download report method for combined report
  downloadCombinedPDF(): void {
    if (this.todayWorks.length === 0 && this.todayStockAssignments.length === 0) {
      return;
    }

    try {
      const doc = new jsPDF();
      
      // Add header box
      doc.setDrawColor(0);
      doc.setFillColor(240, 240, 240);
      doc.rect(10, 10, 190, 40, 'F');
      
      // Add header text
      doc.setFontSize(18);
      doc.setFont('helvetica', 'bold');
      doc.text("AVM Tracking System", 15, 25);
      
      doc.setFontSize(14);
      doc.setFont('helvetica', 'normal');
      doc.text("Today's Report", 15, 35);
      
      // Add date on the right side
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      const today = new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
      doc.text(today, 195, 25, { align: 'right' });
      
      // Add works section
      if (this.todayWorks.length > 0) {
        let yPosition = 65;
        
        // Section title
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text("Works", 15, yPosition);
        yPosition += 10;
        
        // Table headers
        doc.setFontSize(9);
        doc.setFont('helvetica', 'bold');
        const workHeaders = ['Description', 'Branch', 'Status', 'Assigned To'];
        const workColumnWidths = [80, 35, 25, 35];
        let xPos = 15;
        
        workHeaders.forEach((header, index) => {
          doc.text(header, xPos, yPosition);
          xPos += workColumnWidths[index];
        });
        yPosition += 7;
        
        // Draw table borders
        doc.setDrawColor(0);
        doc.setLineWidth(0.1);
        
        // Draw horizontal line under headers
        doc.line(15, yPosition, 175, yPosition);
        yPosition += 5;
        
        // Table data
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        this.todayWorks.forEach((work, rowIndex) => {
          if (yPosition > 250) {
            doc.addPage();
            yPosition = 20;
            // Redraw headers on new page
            doc.setFont('helvetica', 'bold');
            xPos = 15;
            workHeaders.forEach((header, colIndex) => {
              doc.text(header, xPos, yPosition);
              xPos += workColumnWidths[colIndex];
            });
            yPosition += 7;
            doc.line(15, yPosition, 175, yPosition);
            yPosition += 5;
            doc.setFont('helvetica', 'normal');
          }
          
          const employees = work.WorkAssignments?.map((a: any) => a.Employee?.EmpName).filter(Boolean).join(', ') || 'Not assigned';
          const branch = work.Branch?.BraName || 'Unknown';
          const description = work.description || 'No description';
          
          // Split long descriptions into multiple lines
          const descriptionLines = doc.splitTextToSize(description, 75);
          const lineHeight = 5;
          const rowHeight = Math.max(descriptionLines.length * lineHeight + 2, 10);
          
          // Draw row borders
          const rowTop = yPosition - 5;
          const rowBottom = yPosition + rowHeight - 5;
          
          // Vertical lines for columns
          let currentX = 15;
          workColumnWidths.forEach((width, index) => {
            doc.line(currentX, rowTop, currentX, rowBottom);
            currentX += width;
          });
          doc.line(currentX, rowTop, currentX, rowBottom); // Right border
          
          xPos = 15;
          
          // Description (multi-line)
          descriptionLines.forEach((line: string) => {
            doc.text(line, xPos, yPosition);
            yPosition += lineHeight;
          });
          
          // Reset yPosition for other columns
          yPosition -= (descriptionLines.length * lineHeight) - 2;
          xPos += 80;
          
          // Branch
          const branchLines = doc.splitTextToSize(branch, 30);
          branchLines.forEach((line: string) => {
            doc.text(line, xPos, yPosition);
            yPosition += lineHeight;
          });
          
          // Reset yPosition for status
          yPosition -= (branchLines.length * lineHeight) - 2;
          xPos += 35;
          
          // Status
          doc.text(work.status, xPos, yPosition);
          xPos += 25;
          
          // Assigned To (multi-line if needed)
          const employeeLines = doc.splitTextToSize(employees, 30);
          employeeLines.forEach((line: string) => {
            doc.text(line, xPos, yPosition);
            yPosition += lineHeight;
          });
          
          // Draw bottom border for this row
          doc.line(15, rowBottom, 175, rowBottom);
          
          // Move to next row
          yPosition = Math.max(yPosition, yPosition - (employeeLines.length * lineHeight) + 2) + rowHeight + 3;
        });
        
        yPosition += 15;
      }
      
      // Add stock assignments section
      if (this.todayStockAssignments.length > 0) {
        let yPosition = this.todayWorks.length > 0 ? 65 + this.todayWorks.length * 12 + 30 : 65;
        
        if (yPosition > 240) {
          doc.addPage();
          yPosition = 20;
        }
        
        // Section title
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text("Stock Assignments", 15, yPosition);
        yPosition += 10;
        
        // Table headers
        doc.setFontSize(9);
        doc.setFont('helvetica', 'bold');
        const stockHeaders = ['Stock Name', 'Quantity', 'Assigned To', 'Status'];
        const stockColumnWidths = [70, 25, 50, 30];
        let xPos = 15;
        
        stockHeaders.forEach((header, index) => {
          doc.text(header, xPos, yPosition);
          xPos += stockColumnWidths[index];
        });
        yPosition += 7;
        
        // Draw table borders
        doc.setDrawColor(0);
        doc.setLineWidth(0.1);
        
        // Draw horizontal line under headers
        doc.line(15, yPosition, 175, yPosition);
        yPosition += 5;
        
        // Table data
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        this.todayStockAssignments.forEach((assignment, rowIndex) => {
          if (yPosition > 250) {
            doc.addPage();
            yPosition = 20;
            // Redraw headers on new page
            doc.setFont('helvetica', 'bold');
            xPos = 15;
            stockHeaders.forEach((header, colIndex) => {
              doc.text(header, xPos, yPosition);
              xPos += stockColumnWidths[colIndex];
            });
            yPosition += 7;
            doc.line(15, yPosition, 175, yPosition);
            yPosition += 5;
            doc.setFont('helvetica', 'normal');
          }
          
          const stockName = assignment.TotalStock?.StockName || 'Unknown Stock';
          const employee = assignment.Employee?.EmpName || 'Unknown Employee';
          
          // Split long text into multiple lines
          const stockNameLines = doc.splitTextToSize(stockName, 65);
          const employeeLines = doc.splitTextToSize(employee, 45);
          const lineHeight = 5;
          const rowHeight = Math.max(stockNameLines.length * lineHeight + 2, employeeLines.length * lineHeight + 2, 10);
          
          // Draw row borders
          const rowTop = yPosition - 5;
          const rowBottom = yPosition + rowHeight - 5;
          
          // Vertical lines for columns
          let currentX = 15;
          stockColumnWidths.forEach((width, index) => {
            doc.line(currentX, rowTop, currentX, rowBottom);
            currentX += width;
          });
          doc.line(currentX, rowTop, currentX, rowBottom); // Right border
          
          xPos = 15;
          
          // Stock Name (multi-line)
          stockNameLines.forEach((line: string) => {
            doc.text(line, xPos, yPosition);
            yPosition += lineHeight;
          });
          
          // Reset yPosition for quantity
          yPosition -= (stockNameLines.length * lineHeight) - 2;
          xPos += 70;
          
          // Quantity
          doc.text(assignment.assignedQuantity.toString(), xPos, yPosition);
          xPos += 25;
          
          // Assigned To (multi-line if needed)
          const currentY = yPosition;
          employeeLines.forEach((line: string) => {
            doc.text(line, xPos, yPosition);
            yPosition += lineHeight;
          });
          
          // Reset yPosition for status
          yPosition = currentY;
          xPos += 50;
          
          // Status
          doc.text(assignment.status || 'ASSIGNED', xPos, yPosition);
          
          // Draw bottom border for this row
          doc.line(15, rowBottom, 175, rowBottom);
          
          // Move to next row
          yPosition = Math.max(yPosition, currentY + rowHeight) + 3;
        });
      }
      
      // Save PDF
      doc.save(`Today_Complete_Report_${new Date().toISOString().split('T')[0]}.pdf`);
      
    } catch (error: unknown) {
      console.error('Error generating PDF report:', error);
      this.errorMessage = 'Error generating today\'s PDF report';
      setTimeout(() => this.errorMessage = '', 3000);
    }
  }

  // Download report method for text format
  downloadTextReport(): void {
    if (this.todayWorks.length === 0 && this.todayStockAssignments.length === 0) {
      return;
    }

    try {
      const today = new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });

      let content = '';
      
      // Professional header with better formatting
      content += '\n';
      content += '╔════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════╗\n';
      content += '║' + ' '.repeat(35) + '🏢 AVM TRACKING SYSTEM 🏢' + ' '.repeat(35) + '║\n';
      content += '║' + ' '.repeat(38) + '📊 DAILY REPORT' + ' '.repeat(38) + '║\n';
      content += '║' + ' '.repeat(32) + '📅 ' + today + ' 📅' + ' '.repeat(32) + '║\n';
      content += '╚════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════╝\n\n';

      // Works section with improved formatting
      if (this.todayWorks.length > 0) {
        content += '┌─────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┐\n';
        content += '│' + ' '.repeat(35) + '🔧 WORK ASSIGNMENTS' + ' '.repeat(35) + '│\n';
        content += '├─────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┤\n';
        content += '│ Sr.  │ Branch                │ Description                                                   │ Assigned To                │ Status     │\n';
        content += '├───────┼───────────────────────┼───────────────────────────────────────────────────────────────────────┼───────────────────────────┼────────────┤\n';

        this.todayWorks.forEach((work, index) => {
          const employees = work.WorkAssignments?.map((a: any) => a.Employee?.EmpName).filter(Boolean).join(', ') || 'Not assigned';
          const branch = (work.Branch?.BraName || 'Unknown').substring(0, 21);
          const description = (work.description || 'No description').substring(0, 63);
          const assignedTo = employees.substring(0, 25);
          const status = work.status || 'N/A';
          
          content += `│ ${(index + 1).toString().padStart(4)} │ ${branch.padEnd(21)} │ ${description.padEnd(63)} │ ${assignedTo.padEnd(25)} │ ${status.padEnd(10)} │\n`;
        });

        content += '└───────┴───────────────────────┴───────────────────────────────────────────────────────────────────────┴───────────────────────────┴────────────┘\n\n';
      } else {
        content += '┌─────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┐\n';
        content += '│' + ' '.repeat(35) + '🔧 WORK ASSIGNMENTS' + ' '.repeat(35) + '│\n';
        content += '├─────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┤\n';
        content += '│' + ' '.repeat(35) + '📋 No work assignments for today' + ' '.repeat(35) + '│\n';
        content += '└─────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┘\n\n';
      }

      // Stock assignments section with improved formatting
      if (this.todayStockAssignments.length > 0) {
        content += '┌─────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┐\n';
        content += '│' + ' '.repeat(34) + '📦 INVENTORY ASSIGNMENTS' + ' '.repeat(34) + '│\n';
        content += '├─────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┤\n';
        content += '│ Sr.  │ Stock Item                                            │ Quantity │ Assigned To                │ Remarks                    │\n';
        content += '├───────┼───────────────────────────────────────────────────────────────┼──────────┼───────────────────────────┼────────────────────────────┤\n';

        this.todayStockAssignments.forEach((assignment, index) => {
          const stockName = (assignment.TotalStock?.StockName || 'Unknown Stock').substring(0, 55);
          const quantity = assignment.assignedQuantity?.toString() || '0';
          const employee = (assignment.Employee?.EmpName || 'Unknown Employee').substring(0, 25);
          const remarks = (assignment.remarks || 'No remarks').substring(0, 26);
          
          content += `│ ${(index + 1).toString().padStart(4)} │ ${stockName.padEnd(55)} │ ${quantity.padStart(8)} │ ${employee.padEnd(25)} │ ${remarks.padEnd(26)} │\n`;
        });

        content += '└───────┴───────────────────────────────────────────────────────────────┴──────────┴───────────────────────────┴────────────────────────────┘\n\n';
      } else {
        content += '┌─────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┐\n';
        content += '│' + ' '.repeat(34) + '📦 INVENTORY ASSIGNMENTS' + ' '.repeat(34) + '│\n';
        content += '├─────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┤\n';
        content += '│' + ' '.repeat(33) + '📦 No inventory assignments for today' + ' '.repeat(33) + '│\n';
        content += '└─────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┘\n\n';
      }

      // Professional footer
      content += '╔════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════╗\n';
      content += '║' + ' '.repeat(30) + '📊 REPORT INFORMATION' + ' '.repeat(30) + '║\n';
      content += '╠════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════╣\n';
      content += `║ 🕒 Generated: ${new Date().toLocaleString().padEnd(80)} ║\n`;
      content += `║ 🏢 System:    AVM Tracking System${' '.repeat(55)} ║\n`;
      content += `║ 📧 Contact:   admin@avm.com${' '.repeat(59)} ║\n`;
      content += '╠════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════╣\n';
      content += '║' + ' '.repeat(28) + '🎉 THANK YOU FOR USING AVM TRACKING SYSTEM 🎉' + ' '.repeat(28) + '║\n';
      content += '╚════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════╝\n';

      // Create and download the file
      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Today_Report_Text_${new Date().toISOString().split('T')[0]}.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

    } catch (error: unknown) {
      console.error('Error generating text report:', error);
      this.errorMessage = 'Error generating today\'s text report';
      setTimeout(() => this.errorMessage = '', 3000);
    }
  }
}

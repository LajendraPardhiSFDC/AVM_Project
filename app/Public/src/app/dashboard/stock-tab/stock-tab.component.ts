import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { StockService, TotalStock } from '../../../services/stock.service';
import { FilterField } from '../../shared/filter/filter.component';

@Component({
  selector: 'app-stock-tab',
  templateUrl: './stock-tab.component.html',
  styleUrls: ['./stock-tab.component.css']
})
export class StockTabComponent implements OnInit {
  filteredStocks: TotalStock[] = [];
  allStocks: TotalStock[] = [];
  stockForm: FormGroup;
  isEditing = false;
  loading = false;
  errorMessage = '';
  successMessage = '';
  showForm = false;
  activeFilters: any = {};

  filterFields: FilterField[] = [
    {
      name: 'stockName',
      label: 'Stock Name',
      type: 'text',
      placeholder: 'Search by stock name'
    },
    {
      name: 'stockAddress',
      label: 'Stock Address',
      type: 'text',
      placeholder: 'Search by stock address'
    },
    {
      name: 'minTotalQty',
      label: 'Min Total Quantity',
      type: 'number',
      placeholder: 'Minimum total quantity'
    },
    {
      name: 'maxTotalQty',
      label: 'Max Total Quantity',
      type: 'number',
      placeholder: 'Maximum total quantity'
    },
    {
      name: 'minBalanceQty',
      label: 'Min Balance Quantity',
      type: 'number',
      placeholder: 'Minimum balance quantity'
    },
    {
      name: 'maxBalanceQty',
      label: 'Max Balance Quantity',
      type: 'number',
      placeholder: 'Maximum balance quantity'
    },
    {
      name: 'entryDate',
      label: 'Entry Date',
      type: 'date'
    }
  ];

  constructor(
    private stockService: StockService,
    private fb: FormBuilder
  ) {
    this.stockForm = this.fb.group({
      StockId: [null],
      StockName: ['', [Validators.required]],
      TotalQty: [0, [Validators.required, Validators.min(0)]],
      BalanceQty: [0, [Validators.required, Validators.min(0)]],
      StockAddress: [''],
      StockEntryDate: [new Date().toISOString().split('T')[0]]
    });
  }

  ngOnInit(): void {
    this.loadStocks();
  }

  loadStocks(): void {
    this.loading = true;
    this.stockService.getAllStocks().subscribe({
      next: (data) => {
        this.allStocks = data;
        this.applyFilters();
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = 'Error loading stocks: ' + (error.error?.message || 'Unknown error');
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

  
  editStock(stock: TotalStock): void {
    this.isEditing = true;
    this.showForm = true;
    const entryDate = stock.StockEntryDate ? new Date(stock.StockEntryDate).toISOString().split('T')[0] : '';
    this.stockForm.patchValue({
      StockId: stock.StockId,
      StockName: stock.StockName || '',
      TotalQty: stock.TotalQty || 0,
      BalanceQty: stock.BalanceQty || 0,
      StockAddress: stock.StockAddress || '',
      StockEntryDate: entryDate
    });
  }

  saveStock(): void {
    if (this.stockForm.valid) {
      this.loading = true;
      this.errorMessage = '';
      this.successMessage = '';

      const stockData = this.stockForm.value;
      
      if (stockData.StockId) {
        this.stockService.updateStock(stockData.StockId, stockData).subscribe({
          next: () => {
            this.successMessage = 'Stock updated successfully!';
            this.loadStocks();
            this.resetForm();
            this.loading = false;
            setTimeout(() => this.successMessage = '', 3000);
          },
          error: (error) => {
            this.errorMessage = 'Error updating stock: ' + (error.error?.message || 'Unknown error');
            this.loading = false;
          }
        });
      } else {
        this.stockService.saveStock(stockData).subscribe({
          next: () => {
            this.successMessage = 'Stock created successfully!';
            this.loadStocks();
            this.resetForm();
            this.loading = false;
            setTimeout(() => this.successMessage = '', 3000);
          },
          error: (error) => {
            this.errorMessage = 'Error creating stock: ' + (error.error?.message || 'Unknown error');
            this.loading = false;
          }
        });
      }
    } else {
      this.errorMessage = 'Please fill in all required fields correctly';
      this.markFormGroupTouched(this.stockForm);
    }
  }

  resetForm(): void {
    this.stockForm.reset({
      TotalQty: 0,
      BalanceQty: 0,
      StockEntryDate: new Date().toISOString().split('T')[0]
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

  isFieldInvalid(fieldName: string): boolean {
    const field = this.stockForm.get(fieldName);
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
    let filtered = [...this.allStocks];

    if (this.activeFilters.stockName) {
      filtered = filtered.filter(stock => 
        stock.StockName?.toLowerCase().includes(this.activeFilters.stockName.toLowerCase())
      );
    }

    if (this.activeFilters.stockAddress) {
      filtered = filtered.filter(stock => 
        stock.StockAddress?.toLowerCase().includes(this.activeFilters.stockAddress.toLowerCase())
      );
    }

    if (this.activeFilters.minTotalQty) {
      filtered = filtered.filter(stock => 
        (stock.TotalQty || 0) >= Number(this.activeFilters.minTotalQty)
      );
    }

    if (this.activeFilters.maxTotalQty) {
      filtered = filtered.filter(stock => 
        (stock.TotalQty || 0) <= Number(this.activeFilters.maxTotalQty)
      );
    }

    if (this.activeFilters.minBalanceQty) {
      filtered = filtered.filter(stock => 
        (stock.BalanceQty || 0) >= Number(this.activeFilters.minBalanceQty)
      );
    }

    if (this.activeFilters.maxBalanceQty) {
      filtered = filtered.filter(stock => 
        (stock.BalanceQty || 0) <= Number(this.activeFilters.maxBalanceQty)
      );
    }

    if (this.activeFilters.entryDate) {
      filtered = filtered.filter(stock => {
        const entryDate = stock.StockEntryDate ? new Date(stock.StockEntryDate).toISOString().split('T')[0] : '';
        return entryDate === this.activeFilters.entryDate;
      });
    }

    this.filteredStocks = filtered;
  }

  get stocks(): TotalStock[] {
    return this.filteredStocks;
  }

  downloadStockPDF(): void {
    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.stockService.downloadStockPDF().subscribe({
      next: (blob: Blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `TotalStock_List_${new Date().toISOString().split('T')[0]}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
        
        this.successMessage = 'PDF downloaded successfully!';
        this.loading = false;
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: (error) => {
        this.errorMessage = 'Error downloading PDF: ' + (error.message || 'Unknown error');
        this.loading = false;
      }
    });
  }

  deleteStock(stockId: number): void {
    if (confirm('Are you sure you want to delete this stock? This action cannot be undone.')) {
      this.loading = true;
      this.errorMessage = '';
      this.successMessage = '';

      this.stockService.deleteStock(stockId).subscribe({
        next: () => {
          this.successMessage = 'Stock deleted successfully!';
          this.loadStocks();
          this.loading = false;
          setTimeout(() => this.successMessage = '', 3000);
        },
        error: (error) => {
          this.errorMessage = 'Error deleting stock: ' + (error.error?.message || 'Unknown error');
          this.loading = false;
        }
      });
    }
  }
}




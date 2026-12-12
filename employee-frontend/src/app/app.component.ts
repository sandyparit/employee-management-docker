import { Component, OnInit } from '@angular/core';
import { Employee } from './employee.model';
import { EmployeeService } from './employee.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html'
})
export class AppComponent implements OnInit {
  employees: Employee[] = [];
  form: Employee = this.emptyForm();
  editingId: number | null = null;
  loading = false;
  message = '';
  error = '';

  constructor(private employeeService: EmployeeService) {}

  ngOnInit(): void {
    this.loadEmployees();
  }

  emptyForm(): Employee {
    return { firstName: '', lastName: '', email: '', department: '' };
  }

  loadEmployees(): void {
    this.loading = true;
    this.employeeService.getEmployees().subscribe({
      next: data => {
        this.employees = data;
        this.loading = false;
      },
      error: () => {
        this.error = 'Could not load employees. Check that the backend and database are running.';
        this.loading = false;
      }
    });
  }

  saveEmployee(): void {
    this.message = '';
    this.error = '';

    const request = this.editingId === null
      ? this.employeeService.addEmployee(this.form)
      : this.employeeService.updateEmployee(this.editingId, this.form);

    request.subscribe({
      next: () => {
        this.message = this.editingId === null
          ? 'Employee added successfully.'
          : 'Employee updated successfully.';
        this.cancelEdit();
        this.loadEmployees();
      },
      error: err => {
        this.error = err?.error?.detail || err?.error?.message || 'Unable to save employee. Check the values and try again.';
      }
    });
  }

  editEmployee(employee: Employee): void {
    this.editingId = employee.id ?? null;
    this.form = { ...employee };
    this.message = '';
    this.error = '';
  }

  deleteEmployee(employee: Employee): void {
    if (!employee.id || !confirm(`Delete ${employee.firstName} ${employee.lastName}?`)) {
      return;
    }

    this.employeeService.deleteEmployee(employee.id).subscribe({
      next: () => {
        this.message = 'Employee deleted successfully.';
        this.loadEmployees();
      },
      error: () => this.error = 'Unable to delete employee.'
    });
  }

  cancelEdit(): void {
    this.editingId = null;
    this.form = this.emptyForm();
  }
}

import { Component, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { GeminiService } from '../services/gemini.service';
import { SqlExecutionService } from '../services/sql-execution';

@Component({
  selector: 'app-generator',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './generator.html',
  styleUrls: ['./generator.scss']
})
export class GeneratorComponent {
  title = 'SQL Statement Generator';

  tableForm: FormGroup;
  generatedSql: string = '';
  isLoading: boolean = false;
  error: string | null = null;

  dataTypes = [
    'INT', 'BIGINT', 'VARCHAR', 'CHAR', 'TEXT', 'DECIMAL', 'FLOAT',
    'DOUBLE', 'BOOLEAN', 'DATE', 'TIMESTAMP', 'DATETIME', 'UUID'
  ];

  dialects = ['MySQL', 'PostgreSQL', 'SQL Server', 'Oracle', 'SQLite', 'H2'];

  executionResult: string | null = null;
  executionError: string | null = null;
  isExecuting: boolean = false;

  actionTypes = ['Create Table', 'Alter Table', 'Insert Data', 'Update Data', 'Delete Data'];

  constructor(
    private fb: FormBuilder,
    private geminiService: GeminiService,
    private cdr: ChangeDetectorRef,
    private sqlExecutionService: SqlExecutionService
  ) {
    this.tableForm = this.fb.group({
      apiKey: ['', Validators.required],
      dialect: ['MySQL', Validators.required],
      actionType: ['Create Table', Validators.required],
      tableName: ['', Validators.required],
      instruction: [''],
      columns: this.fb.array([])
    });

    // Add first column by default
    this.addColumn();
  }

  get columns(): FormArray {
    return this.tableForm.get('columns') as FormArray;
  }

  get actionType(): string {
    return this.tableForm.get('actionType')?.value;
  }

  isCreateAction(): boolean {
    return this.actionType === 'Create Table';
  }

  getInstructionPlaceholder(): string {
    switch (this.actionType) {
      case 'Alter Table':
        return 'e.g. Add a new column called age (INT) or rename column name to fullname';
      case 'Insert Data':
        return 'e.g. Insert a new user named John Doe with email john@example.com';
      case 'Update Data':
        return 'e.g. Update age to 30 for the user with id 1';
      case 'Delete Data':
        return 'e.g. Delete the user with id 5 or all users from London';
      default:
        return 'Provide specific instructions for the AI...';
    }
  }

  newColumn(): FormGroup {
    return this.fb.group({
      name: ['', Validators.required],
      type: ['VARCHAR', Validators.required],
      length: [''],
      primaryKey: [false],
      notNull: [false],
      unique: [false]
    });
  }

  addColumn() {
    this.columns.push(this.newColumn());
  }

  removeColumn(index: number) {
    this.columns.removeAt(index);
  }

  buildPrompt(): string {
    const value = this.tableForm.value;

    if (this.isCreateAction()) {
      let prompt = `Generate a DROP TABLE IF EXISTS statement followed by a CREATE TABLE SQL statement for a ${value.dialect} database.\n`;
      prompt += `Table name: ${value.tableName}\n`;
      prompt += `Columns:\n`;

      for (const col of value.columns) {
        prompt += `- ${col.name} ${col.type}`;
        if (col.length) {
          prompt += `(${col.length})`;
        }

        let constraints = [];
        if (col.primaryKey) constraints.push('PRIMARY KEY');
        if (col.notNull) constraints.push('NOT NULL');
        if (col.unique) constraints.push('UNIQUE');

        if (constraints.length > 0) {
          prompt += ` ${constraints.join(' ')}`;
        }
        prompt += `\n`;
      }
      return prompt;
    } else {
      let commandType = value.actionType.split(' ')[0].toUpperCase(); // ALTER, INSERT, UPDATE, DELETE
      let prompt = `Generate an ${commandType} SQL statement for a ${value.dialect} database.\n`;
      prompt += `Table name: ${value.tableName}\n`;
      prompt += `Instruction: ${value.instruction}\n`;
      return prompt;
    }
  }

  onSubmit() {
    // If it's a Create Table action, we validate everything
    // If it's anything else, we only validate the main fields and ignore the hidden columns
    let isFormValid = false;
    if (this.isCreateAction()) {
      isFormValid = this.tableForm.valid;
    } else {
      // Validate only main fields
      const { apiKey, tableName, actionType } = this.tableForm.controls;
      isFormValid = apiKey.valid && tableName.valid && actionType.valid;
    }

    if (!isFormValid) {
      this.tableForm.markAllAsTouched();
      this.error = 'Please fill in all required fields.';
      return;
    }

    this.isLoading = true;
    this.error = null;
    this.generatedSql = '';
    this.cdr.detectChanges();

    const prompt = this.buildPrompt();
    const apiKey = this.tableForm.get('apiKey')?.value;

    this.geminiService.generateSql(prompt, apiKey).subscribe({
      next: (sql: string) => {
        this.generatedSql = sql;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        console.error(err);
        this.error = 'Failed to generate SQL. Please check your API key or try again.';
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  onExecuteLocalDb() {
    if (!this.generatedSql) return;

    this.isExecuting = true;
    this.executionResult = null;
    this.executionError = null;

    this.sqlExecutionService.executeSql(
      this.generatedSql,
      this.tableForm.value.tableName,
      this.tableForm.value.actionType
    ).subscribe({
      next: (response: any) => {
        this.isExecuting = false;
        this.executionResult = response.message || 'Execution successful';
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.isExecuting = false;
        this.executionError = err.error?.error || err.message || 'Execution failed';
        this.cdr.detectChanges();
      }
    });
  }
}

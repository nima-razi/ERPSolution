namespace ERPSolution.Models
{
    public class Employee
    {
        public int EmployeeId { get; set; } 
        public required string EmployeeName { get; set; } = string.Empty;
        public required bool Presence { get; set; }
        public required int Salary { get; set; }
    }
}

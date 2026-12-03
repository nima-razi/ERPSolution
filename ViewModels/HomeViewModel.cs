using ERPSolution.Models;

namespace ERPSolution.ViewModels
{
    public class HomeViewModel
    {
        public required List<Employee> Employees { get; init; }
        public required List<Location> Locations { get; init; }
        public required List<Report> Reports { get; init; }
        public required string[] EmployeeNames { get; init; }
        public required long[] CumulativeSalaryExpenses { get; init; }
        public required string[] CustomerNames { get; init; }
        public required long[] CumulativeCustomerPayments { get; init; }
        public int IssueCount { get; init; }
        public int ResolvingIssueCount { get; init; }
    }
}
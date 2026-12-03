using ERPSolution.Models;
using ERPSolution.ViewModels;
using Microsoft.AspNetCore.Mvc;
using System.Diagnostics;
using System.Text.Json;

namespace ERPSolution.Controllers
{
    public class HomeController : Controller
    {
        private readonly IWebHostEnvironment _environment;

        public HomeController(IWebHostEnvironment environment)
        {
            _environment = environment;
        }

        public async Task<IActionResult> Index()
        {
            var dataPath = Path.Combine(_environment.ContentRootPath, "Data");
            var jsonFiles = await Task.WhenAll(
                System.IO.File.ReadAllTextAsync(Path.Combine(dataPath, "Employees.json")),
                System.IO.File.ReadAllTextAsync(Path.Combine(dataPath, "Customers.json")),
                System.IO.File.ReadAllTextAsync(Path.Combine(dataPath, "Locations.json")),
                System.IO.File.ReadAllTextAsync(Path.Combine(dataPath, "Reports.json")));
            var employees = JsonSerializer.Deserialize<List<Employee>>(jsonFiles[0])
                ?? throw new InvalidDataException("Employees.json did not contain an employee list.");
            var customers = JsonSerializer.Deserialize<List<Customer>>(jsonFiles[1])
                ?? throw new InvalidDataException("Customers.json did not contain a customer list.");
            var locations = JsonSerializer.Deserialize<List<Location>>(jsonFiles[2])
                ?? throw new InvalidDataException("Locations.json did not contain a location list.");
            var reports = JsonSerializer.Deserialize<List<Report>>(jsonFiles[3])
                ?? throw new InvalidDataException("Reports.json did not contain a report list.");

            return View(new HomeViewModel
            {
                Employees = employees,
                Locations = locations,
                Reports = reports,
                EmployeeNames = employees.Select(employee => employee.EmployeeName).ToArray(),
                CumulativeSalaryExpenses = BuildCumulativeTotals(employees.Select(employee => employee.Salary)),
                CustomerNames = customers.Select(customer => customer.CustomerName).ToArray(),
                CumulativeCustomerPayments = BuildCumulativeTotals(customers.Select(customer => customer.MonthlyPayment)),
                IssueCount = reports.Count,
                ResolvingIssueCount = reports.Count(report => report.Resolving)
            });
        }

        public async Task<IActionResult> Customers()
        {
            var path = Path.Combine(_environment.ContentRootPath, "Data", "Customers.json");
            var json = await System.IO.File.ReadAllTextAsync(path);
            var customers = JsonSerializer.Deserialize<List<Customer>>(json)
                ?? throw new InvalidDataException("Customers.json did not contain an customer list.");

            return View(customers);
        }

        public async Task<IActionResult> Employees()
        {
            var path = Path.Combine(_environment.ContentRootPath, "Data", "Employees.json");
            var json = await System.IO.File.ReadAllTextAsync(path);
            var employees = JsonSerializer.Deserialize<List<Employee>>(json)
                ?? throw new InvalidDataException("Employees.json did not contain an employee list.");

            return View(employees);
        }

        public async Task<IActionResult> Locations()
        {
            var dataPath = Path.Combine(_environment.ContentRootPath, "Data");
            var locationsJson = await System.IO.File.ReadAllTextAsync(Path.Combine(dataPath, "Locations.json"));
            var locations = JsonSerializer.Deserialize<List<Location>>(locationsJson)
                ?? throw new InvalidDataException("Locations.json did not contain a location list.");
            var customersJson = await System.IO.File.ReadAllTextAsync(Path.Combine(dataPath, "Customers.json"));
            var customers = JsonSerializer.Deserialize<List<Customer>>(customersJson)
                ?? throw new InvalidDataException("Customers.json did not contain a customer list.");
            var customerNamesById = customers.ToDictionary(customer => customer.CustomerId, customer => customer.CustomerName);
            var locationViewModels = locations.Select(location => new LocationViewModel
            {
                LocationId = location.LocationId,
                LocationAddress = location.LocationAddress,
                CustomerName = customerNamesById.TryGetValue(location.CustomerId, out var customerName)
                    ? customerName
                    : throw new InvalidDataException($"Location {location.LocationId} references unknown customer {location.CustomerId}.")
            }).ToList();

            return View(locationViewModels);
        }
        public async Task<IActionResult> Reports()
        {
            var dataPath = Path.Combine(_environment.ContentRootPath, "Data");
            var reportsJson = await System.IO.File.ReadAllTextAsync(Path.Combine(dataPath, "Reports.json"));
            var reports = JsonSerializer.Deserialize<List<Report>>(reportsJson)
                ?? throw new InvalidDataException("Reports.json did not contain a report list.");
            var locationsJson = await System.IO.File.ReadAllTextAsync(Path.Combine(dataPath, "Locations.json"));
            var locations = JsonSerializer.Deserialize<List<Location>>(locationsJson)
                ?? throw new InvalidDataException("Locations.json did not contain a location list.");

            return View(BuildReportViewModels(reports, locations));
        }

        public IActionResult Privacy()
        {
            return View();
        }

        [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
        public IActionResult Error()
        {
            return View(new ErrorViewModel { RequestId = Activity.Current?.Id ?? HttpContext.TraceIdentifier });
        }

        private static long[] BuildCumulativeTotals(IEnumerable<int> amounts)
        {
            var cumulativeTotal = 0L;
            return amounts.Select(amount => cumulativeTotal = checked(cumulativeTotal + amount)).ToArray();
        }

        private static List<ReportViewModel> BuildReportViewModels(IEnumerable<Report> reports, IEnumerable<Location> locations)
        {
            var locationAddressesById = locations.ToDictionary(location => location.LocationId, location => location.LocationAddress);
            return reports.Select(report => new ReportViewModel
            {
                ReportId = report.ReportId,
                ReportName = report.ReportName,
                ReportDescription = report.ReportDescription,
                Resolving = report.Resolving,
                LocationAddress = report.LocationId is int locationId
                    ? locationAddressesById.TryGetValue(locationId, out var locationAddress)
                        ? locationAddress
                        : throw new InvalidDataException($"Report {report.ReportId} references unknown location {locationId}.")
                    : null
            }).ToList();
        }
    }
}

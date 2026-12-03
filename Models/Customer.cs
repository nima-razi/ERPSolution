using System.Xml.Schema;

namespace ERPSolution.Models
{
    public class Customer
    {
        public int CustomerId { get; set; }
        public required string CustomerName { get; set; }
        public required int MonthlyPayment { get; set; }
    }
}

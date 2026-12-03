namespace ERPSolution.Models
{
    public class Location
    {
        public int LocationId { get; set; }
        public int CustomerId { get; set; }
        public int EmployeeId { get; set; }
        public string LocationName { get; set; } = string.Empty;
        public required string LocationAddress { get; set; }
        public required bool Issues { get; set; }
        public required bool Resolving { get; set; }
    }
}
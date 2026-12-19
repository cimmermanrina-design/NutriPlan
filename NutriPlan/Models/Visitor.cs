using System.ComponentModel.DataAnnotations;

namespace NutriPlan.Models
{
    /// <summary>
    /// Посетитель сервиса без регистрации.
    /// </summary>
    public class Visitor
    {
        [Key]
        [MaxLength(64)]
        public string OwnerKey { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public List<SavedDish> Dishes { get; set; } = new();
    }
}
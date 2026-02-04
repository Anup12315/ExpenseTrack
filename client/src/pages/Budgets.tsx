import { useFinanceStore } from "@/lib/store";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Pencil, Wallet } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Label } from "@/components/ui/label";

export default function Budgets() {
  const { categories, getCategoryBudget, getCategoryTotal, updateBudget } = useFinanceStore();
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [newLimit, setNewLimit] = useState("");
  const { toast } = useToast();

  const handleUpdateBudget = () => {
    if (editingCategory && newLimit) {
      updateBudget(editingCategory, Number(newLimit));
      toast({
        title: "Budget Updated",
        description: `Budget for ${editingCategory} set to ₹${newLimit}`,
      });
      setEditingCategory(null);
      setNewLimit("");
    }
  };

  return (
    <Layout>
       <div className="space-y-8">
        <div>
          <h2 className="text-3xl font-display font-bold tracking-tight">Budgets</h2>
          <p className="text-muted-foreground">Set spending limits for each category.</p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => {
            const budget = getCategoryBudget(category);
            const spent = getCategoryTotal(category);
            const percentage = budget > 0 ? Math.min((spent / budget) * 100, 100) : 0;
            const isOverBudget = spent > budget && budget > 0;

            return (
              <Card key={category} className="overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-base font-semibold">{category}</CardTitle>
                  <Dialog open={editingCategory === category} onOpenChange={(open) => !open && setEditingCategory(null)}>
                    <DialogTrigger asChild>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 text-muted-foreground hover:text-primary"
                        onClick={() => {
                          setEditingCategory(category);
                          setNewLimit(budget.toString());
                        }}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[425px]">
                      <DialogHeader>
                        <DialogTitle>Set Budget for {category}</DialogTitle>
                        <DialogDescription>
                          Set a monthly spending limit for this category.
                        </DialogDescription>
                      </DialogHeader>
                      <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-4 items-center gap-4">
                          <Label htmlFor="limit" className="text-right">
                            Limit (₹)
                          </Label>
                          <Input
                            id="limit"
                            type="number"
                            value={newLimit}
                            onChange={(e) => setNewLimit(e.target.value)}
                            className="col-span-3"
                          />
                        </div>
                      </div>
                      <DialogFooter>
                        <Button onClick={handleUpdateBudget}>Save changes</Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </CardHeader>
                <CardContent>
                  <div className="mt-3 space-y-2">
                     <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Spent</span>
                      <span className={isOverBudget ? "font-bold text-destructive" : "font-medium"}>
                        ₹{spent.toLocaleString()} <span className="text-muted-foreground font-normal">/ ₹{budget.toLocaleString()}</span>
                      </span>
                    </div>
                    <Progress 
                      value={percentage} 
                      className="h-2" 
                      indicatorClassName={isOverBudget ? "bg-destructive" : percentage > 80 ? "bg-amber-500" : "bg-primary"}
                    />
                    <p className="text-xs text-muted-foreground pt-1">
                      {budget > 0 
                        ? isOverBudget 
                          ? `Over budget by ₹${(spent - budget).toLocaleString()}` 
                          : `₹${(budget - spent).toLocaleString()} remaining`
                        : "No budget set"}
                    </p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </Layout>
  );
}

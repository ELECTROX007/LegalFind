import Header from '@/components/header';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';

export default function AdminPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <main className="flex-1 py-8 px-4 md:px-6">
        <div className="container mx-auto">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline text-3xl text-primary">Admin Dashboard</CardTitle>
              <CardDescription>
                Overview and management of the LegalFind platform.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                 <Card>
                    <CardHeader>
                        <CardTitle>Total Lawyers</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-4xl font-bold">1,234</p>
                    </CardContent>
                 </Card>
                 <Card>
                    <CardHeader>
                        <CardTitle>Pending Verifications</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-4xl font-bold">56</p>
                    </CardContent>
                 </Card>
                 <Card>
                    <CardHeader>
                        <CardTitle>Premium Members</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-4xl font-bold">289</p>
                    </CardContent>
                 </Card>
              </div>
              <div className="mt-8">
                <h3 className="font-headline text-2xl">Verification Hub</h3>
                <p className="text-muted-foreground mt-2">
                  This section will contain a queue to review and approve/reject lawyer documents.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}

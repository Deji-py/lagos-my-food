"use client";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

function ProfileForm() {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    gender: "",
    state: "",
    localGovArea: "",
    address: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = () => {
    console.log("Form submitted:", formData);
  };

  return (
    <Card className="   ring-3 ring-muted border  ">
      {/* Form Fields */}
      <CardContent className="space-y-4">
        {/* Header with Avatar */}
        {/* <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-3">
            <Avatar size="lg">
              <AvatarImage src="https://github.com/shadcn.png" alt="Profile" />
              <AvatarFallback>OM</AvatarFallback>
            </Avatar>
            <div>
              <h2 className="font-medium">Obinna Mikhael</h2>
              <p className="text-sm text-gray-500">obinnamichael@gmail.com</p>
            </div>
          </div>
        </div> */}
        {/* Full Name Row */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="firstName">Full Name</Label>
            <Input
              id="firstName"
              name="firstName"
              placeholder="Your First Name"
              value={formData.firstName}
              onChange={handleChange}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="lastName">Last name</Label>
            <Input
              id="lastName"
              name="lastName"
              placeholder="Your First Name"
              value={formData.lastName}
              onChange={handleChange}
            />
          </div>
        </div>

        {/* Gender and State Row */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="gender">Gender</Label>
            <Select
              value={formData.gender}
              onValueChange={(value) =>
                handleSelectChange("gender", value as string)
              }
            >
              <SelectTrigger className={"w-full"} id="gender">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="male">Male</SelectItem>
                <SelectItem value="female">Female</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="state">State</Label>
            <Select
              value={formData.state}
              onValueChange={(value) =>
                handleSelectChange("state", value as string)
              }
            >
              <SelectTrigger className={"w-full"} id="state">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="state1">State 1</SelectItem>
                <SelectItem value="state2">State 2</SelectItem>
                <SelectItem value="state3">State 3</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Local Gov Area and Address Row */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="localGovArea">Local Gov Area</Label>
            <Select
              value={formData.localGovArea}
              onValueChange={(value) =>
                handleSelectChange("localGovArea", value as string)
              }
            >
              <SelectTrigger className={"w-full"} id="localGovArea">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="area1">Area 1</SelectItem>
                <SelectItem value="area2">Area 2</SelectItem>
                <SelectItem value="area3">Area 3</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="address">Address</Label>
            <Input
              id="address"
              name="address"
              placeholder="Your First Name"
              value={formData.address}
              onChange={handleChange}
            />
          </div>
        </div>
      </CardContent>
      <CardFooter className="flex justify-end">
        <Button className="bg-green-600 hover:bg-green-700">
          Save Changes
        </Button>
      </CardFooter>
    </Card>
  );
}

export default ProfileForm;

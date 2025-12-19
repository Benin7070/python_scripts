"""___________This is an CLI based finance tracker application____________"""



from datetime import datetime
import csv

class OptionError(Exception):  # Define custom exception
    pass

d=datetime.now().date().strftime("%d-%m-%y")   #gets the current date

def file_isEmpty():                 #checks if the file is empty or not
    with open("db.csv","a+",newline='') as f:
        f.seek(0)
        if len(f.read())==0:
            return True
        else:
            return False

def balance():                 #calculates the balance
    with open("db.csv",'r') as f:
        reader=csv.DictReader(f)
        b=0
        for row in reader:
            if row['Type']=="Income":
                b+=int(row['Amount'])
            else:
                b-=int(row['Amount'])
        return b

def exp_validation(amount):     #valdidates the expence amount
    b=balance()
    if b-amount>=0:
        return True
    else:
        return False

def file_access(type,amount,mode):     #accessing the file and adds the data
     with open("db.csv","a+",newline='') as f:
        field=["Type","Amount","mode","Date"]
        writter=csv.DictWriter(f,fieldnames=field)
        if file_isEmpty():
            writter.writeheader()
        writter.writerow({"Type":type,"Amount":amount,"mode":mode,"Date":d})

def income(amount,mode):                #adds income
    try:
        file_access("Income",amount,mode)
        print("Income added")
    except:
        print("Error occured during income updation")

def expence(amount,mode):               #adds expence
    if exp_validation(amount):
        file_access("Expence",amount,mode)
        print("Expence added")

    else:
        print("This expence will bankrupt you")
        h=1
        while h:
            opt=input("Do you really want this?(Yes/No):")      #double checks the bankrupt expence
            try:
                if opt in ["Yes","No"]:
                    match opt:
                        case "Yes":
                            file_access("Expence",amount,mode)
                            print("Expence added")
                        case "No":
                            print("Expence cancelled!! thanks for listening")
                    h=0
                else:
                    raise OptionError
            except OptionError:
                print("Please enter the correct option.")
                continue

                    #________main-application-CLI__________

print("Welcome to the finance tracker application")
print("Today's Date:",d)
print("\n1.Income","2.Expence","3.Balance","4.Exit",sep="\n")

e=1
while e:
    try:
        op=int(input("Enter your option:"))
    except ValueError:
        print("Only enter the option as numbers")
        continue

    match op:
        case 1:
            print("You have seleced income")
            amount=int(input("Enter the amount of income:"))
            mode=input("Enter the mode of income:")
            income(amount,mode)

        case 2:
            print("You have seleced Expence")
            amount=int(input("Enter the amount of Expence:"))
            mode=input("Enter the mode of Expence:")
            expence(amount,mode)

        case 3:
            print("Balance is:",balance())
        case 4:
            print("You are exiting the application")
            e=0


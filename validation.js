export function validateForm(data) {
    console.log("Validating...")
    console.log(data);

    //Store error messages in an array 
    const errors = [];

    // const inValidNames = "";
    // if(data.fname.trim() === "" || data.lname.trim() === "");
    // errors.push("firstname or lastname is empty");

    const validHowMeet = ["Networking Event", "Workplace", "Online Meeting", "other"];
    if(!validHowMeet.includes(data.howMeet)) {
        errors.push("How we met must have values of networking event, workplace, online meeting, or other");
    }
    const validEmailFormats = ["text", "HTML"];
    if(data.mailList === 'checked' && !validEmailFormats.includes(data.emailFormat)) {
        errors.push("Email format must either be text or HTML");
    }
 //Return result
    console.log(errors);
    return {
        isValid: errors.length === 0,
        errors
    };
}